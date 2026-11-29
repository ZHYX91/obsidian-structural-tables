import { Platform, type Editor } from "obsidian";

import type { ImportedHtmlRow, ImportedHtmlTableResult } from "../core/interchange";
import { importedHtmlTableToStructuralSource } from "../core/interchange";
import { validateDocumentReplacement } from "../core/document-replacement";

function positiveSpan(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
}

const HTML_BLOCK_ELEMENTS = new Set(["ADDRESS", "ARTICLE", "BLOCKQUOTE", "DIV", "LI", "P"]);

// CSS-collapsible ASCII whitespace is distinct from nonbreaking Unicode spaces.
const COLLAPSIBLE_HTML_WHITESPACE = /[ \t\r\n\f\v]+/gu;

type HtmlCellTextPart = string | { readonly explicitBreak: true };

function endsInBreak(parts: readonly HtmlCellTextPart[]): boolean {
  const last = parts[parts.length - 1];
  return last !== undefined && (typeof last !== "string" || last.endsWith("\n"));
}

function appendHtmlCellText(node: Node, parts: HtmlCellTextPart[]): void {
  if (node.nodeType === 3) {
    parts.push((node.textContent ?? "").replace(COLLAPSIBLE_HTML_WHITESPACE, " "));
    return;
  }
  if (node.nodeType !== 1) return;
  const element = node as Element;
  if (element.tagName === "BR") {
    parts.push({ explicitBreak: true });
    return;
  }
  const block = HTML_BLOCK_ELEMENTS.has(element.tagName);
  if (block && parts.length > 0 && !endsInBreak(parts)) parts.push("\n");
  for (const child of node.childNodes) appendHtmlCellText(child, parts);
  if (block && !endsInBreak(parts)) parts.push("\n");
}

export function htmlCellText(cell: HTMLTableCellElement): string {
  const parts: HtmlCellTextPart[] = [];
  for (const child of cell.childNodes) appendHtmlCellText(child, parts);
  // Trim formatting whitespace and generated block boundaries, stopping at
  // explicit BR nodes so leading, trailing and repeated authored breaks survive.
  while (typeof parts[0] === "string") {
    parts[0] = parts[0].replace(/^[ \t\r\n\f\v]+/u, "");
    if (parts[0] !== "") break;
    parts.shift();
  }
  while (typeof parts[parts.length - 1] === "string") {
    const last = (parts[parts.length - 1] as string).replace(/[ \t\r\n\f\v]+$/u, "");
    if (last !== "") { parts[parts.length - 1] = last; break; }
    parts.pop();
  }
  return parts.map((part) => typeof part === "string" ? part : "\n").join("")
    .replace(/[ \t]*\n[ \t]*/gu, "\n");
}

interface ClipboardTable {
  document: Document;
  table: HTMLTableElement;
}

function parsedClipboardTable(html: string): ClipboardTable | null {
  let source = html;
  if (!/<table(?:\s|>)/iu.test(source)) {
    // Spreadsheet clipboard fragments can omit the surrounding table and rows.
    const fragment = /^\s*<(colgroup|col|thead|tbody|tfoot|tr|td|th)(?:\s|>)/iu.exec(source)?.[1]?.toLowerCase();
    if (fragment === undefined) return null;
    source = fragment === "td" || fragment === "th" ? `<tr>${source}</tr>` : source;
    source = `<table>${source}</table>`;
  }
  const document = new DOMParser().parseFromString(source, "text/html");
  const table = document.querySelector("table");
  return table instanceof HTMLTableElement ? { document, table } : null;
}

const HARD_UNSUPPORTED_CONTENT = "svg, math, mjx-container, img, embed, .internal-embed, a[href], video, audio, canvas, iframe, object, input, textarea, select, button, script";
const TEXT_SEMANTIC_CONTENT = "code, pre, sup, sub, ol, ul, menu, li, dl, dt, dd, h1, h2, h3, h4, h5, h6";

export function hasPreservedWhitespaceSemantics(table: HTMLTableElement): boolean {
  const ancestors: HTMLElement[] = [];
  for (let element = table.parentElement; element !== null; element = element.parentElement) ancestors.push(element);
  // white-space is inherited. Clipboard wrappers can carry the cell's visible
  // whitespace semantics even when the table has no inline style of its own.
  return [table, ...ancestors, ...table.querySelectorAll<HTMLElement>("[style]")].some((element) => {
    const whiteSpace = element.style.whiteSpace.trim().toLowerCase();
    return whiteSpace === "pre" || whiteSpace === "pre-wrap" || whiteSpace === "pre-line" || whiteSpace === "break-spaces";
  });
}

// Hidden rows, cells and descendants can contain values that are absent from
// the visible clipboard selection. Prefer its complete plain-text flavor.
function hasHiddenTableContent(table: HTMLTableElement): boolean {
  const hidden = (element: HTMLElement): boolean => element.hasAttribute("hidden")
    || element.style.display === "none" || ["hidden", "collapse"].includes(element.style.visibility);
  for (let element: HTMLElement | null = table; element !== null; element = element.parentElement) {
    if (hidden(element)) return true;
  }
  return Array.from(table.querySelectorAll<HTMLElement>("[hidden], [style]")).some(hidden);
}

function hasHardUnsupportedCellContent(table: HTMLTableElement): boolean {
  return table.matches(HARD_UNSUPPORTED_CONTENT)
    || table.querySelector(HARD_UNSUPPORTED_CONTENT) !== null
    || Array.from(table.querySelectorAll("caption")).some((caption) => (caption.textContent ?? "").trim() !== "");
}

function hasUnsupportedCellContent(table: HTMLTableElement): boolean {
  return hasHardUnsupportedCellContent(table)
    || table.querySelector(TEXT_SEMANTIC_CONTENT) !== null
    || hasPreservedWhitespaceSemantics(table) || hasHiddenTableContent(table);
}

function hasMeaningfulContentOutsideTable(document: Document): boolean {
  if (document.querySelectorAll("table").length !== 1) return true;
  // Check the complete HTML payload before removing the table so rich meaning
  // carried by the table itself, an ancestor wrapper, or outside content is not
  // lost by a plain-text fallback.
  if (document.querySelector(HARD_UNSUPPORTED_CONTENT) !== null) return true;
  const clone = document.body.cloneNode(true) as HTMLElement;
  clone.querySelector("table")?.remove();
  return (clone.textContent ?? "").trim() !== "";
}

export function singleCellTextFromClipboardHtml(html: string): string | null {
  const parsed = parsedClipboardTable(html);
  if (parsed === null || hasMeaningfulContentOutsideTable(parsed.document) || hasUnsupportedCellContent(parsed.table)) return null;
  const cells = parsed.table.querySelectorAll<HTMLTableCellElement>("td, th");
  const cell = cells?.length === 1 ? cells[0] : undefined;
  if (cell === undefined) return null;
  return htmlCellText(cell);
}

export type CellClipboardText =
  | { kind: "text"; text: string; fallback: boolean }
  | { kind: "empty" }
  | { kind: "unsupported" };

/** An unsupported HTML payload must never erase the editor selection. */
export function cellClipboardText(html: string, plain: string): CellClipboardText {
  const extracted = html === "" ? null : singleCellTextFromClipboardHtml(html);
  if (extracted !== null && extracted !== "") return { kind: "text", text: extracted, fallback: false };
  if (plain !== "") return { kind: "text", text: plain, fallback: html !== "" };
  if (extracted === "") return { kind: "empty" };
  return { kind: "unsupported" };
}

function rowSpanForClipboardCell(cell: HTMLTableCellElement, remaining: number): number {
  const raw = cell.getAttribute("rowspan");
  const token = raw?.trim() ?? "";
  const parsed = /^[0-9]+$/u.test(token) ? Number(token) : null;
  // HTML cells cannot span two row groups. The DOM rowSpan getter preserves
  // the requested positive value even when the browser layout clips the span.
  return parsed === 0 ? remaining : Math.min(positiveSpan(cell.rowSpan), remaining);
}

function hasMeaningfulTableContent(table: HTMLTableElement): boolean {
  return Array.from(table.querySelectorAll<HTMLTableCellElement>("td, th"))
    .some((cell) => htmlCellText(cell) !== "");
}

function isPureEmptyClipboardTable(html: string): boolean {
  const parsed = parsedClipboardTable(html);
  if (
    parsed === null
    || hasMeaningfulContentOutsideTable(parsed.document)
    || hasUnsupportedCellContent(parsed.table)
  ) return false;
  const cells = Array.from(parsed.table.querySelectorAll<HTMLTableCellElement>("td, th"));
  return cells.length > 0 && cells.every((cell) => htmlCellText(cell) === "");
}

function isPlainFallbackTextSemanticTable(html: string): boolean {
  const parsed = parsedClipboardTable(html);
  if (
    parsed === null
    || hasMeaningfulContentOutsideTable(parsed.document)
    || hasHardUnsupportedCellContent(parsed.table)
  ) return false;
  const cells = parsed.table.querySelectorAll<HTMLTableCellElement>("td, th");
  return cells.length > 0 && (
    parsed.table.querySelector(TEXT_SEMANTIC_CONTENT) !== null
    || hasPreservedWhitespaceSemantics(parsed.table) || hasHiddenTableContent(parsed.table)
  );
}

function importedClipboardTable(html: string): ImportedHtmlTableResult | null {
  const parsed = parsedClipboardTable(html);
  if (
    parsed === null
    || hasMeaningfulContentOutsideTable(parsed.document)
    || hasUnsupportedCellContent(parsed.table)
  ) return null;
  const { table } = parsed;
  // DOM table.rows keeps each row group contiguous. Locate its end once,
  // including for the zero span that extends to the end of this group.
  const sourceRows = Array.from(table.rows);
  let groupEnd = 0;
  const rows: ImportedHtmlRow[] = sourceRows.map((row, index) => {
    if (index === groupEnd) {
      do { groupEnd += 1; } while (groupEnd < sourceRows.length && sourceRows[groupEnd]!.parentElement === row.parentElement);
    }
    const section = row.parentElement?.tagName.toLowerCase() === "thead" ? "head" : "body";
    return {
      section,
      cells: Array.from(row.cells).map((cell) => ({
        text: htmlCellText(cell),
        rowSpan: rowSpanForClipboardCell(cell, groupEnd - index),
        columnSpan: positiveSpan(cell.colSpan),
        header: cell.tagName.toLowerCase() === "th",
      })),
    };
  });
  const result = importedHtmlTableToStructuralSource(rows);
  return result.kind === "too-large" || hasMeaningfulTableContent(table) ? result : null;
}

export function structuralSourceFromClipboardHtml(html: string): string | null {
  const result = importedClipboardTable(html);
  return result?.kind === "table" ? result.source : null;
}

export type WholeTableClipboardImport =
  | { kind: "table"; source: string }
  | { kind: "plain"; text: string }
  | { kind: "blocked-empty" }
  | { kind: "blocked-unsafe-text" }
  | { kind: "blocked-boundary" }
  | { kind: "blocked-size" }
  | { kind: "native" };

/** Classify the complete clipboard payload before taking ownership of a note-level paste. */
export function wholeTableClipboardImport(html: string, plain: string): WholeTableClipboardImport {
  const imported = importedClipboardTable(html);
  if (imported?.kind === "table") return imported;
  if (imported?.kind === "too-large") return { kind: "blocked-size" };
  if (isPureEmptyClipboardTable(html)) {
    return plain !== "" ? { kind: "plain", text: plain } : { kind: "blocked-empty" };
  }
  if (isPlainFallbackTextSemanticTable(html)) {
    return plain !== "" ? { kind: "plain", text: plain } : { kind: "blocked-unsafe-text" };
  }
  return { kind: "native" };
}

function hasNativeClipboardPayload(clipboardData: DataTransfer): boolean {
  if (clipboardData.files?.length > 0) return true;
  const items = clipboardData.items;
  if (items !== undefined && items !== null) {
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (item?.kind === "file") return true;
      if (item?.kind === "string" && item.type !== "" && !item.type.toLowerCase().startsWith("text/")) return true;
    }
  }
  const types = clipboardData.types;
  if (types !== undefined && types !== null) {
    for (const type of Array.from(types)) {
      const normalized = type.toLowerCase();
      if (normalized === "files" || (normalized !== "" && !normalized.startsWith("text/"))) return true;
    }
  }
  return false;
}

/**
 * Replace only complete clipboard payloads explicitly owned by the classifier.
 * Files and other non-text clipboard parts remain completely native so host
 * attachment/import handlers keep their opportunity to act.
 */
export function replaceSelectionFromClipboardTable(
  clipboardData: DataTransfer,
  editor: Editor,
): WholeTableClipboardImport["kind"] {
  if (hasNativeClipboardPayload(clipboardData)) return "native";
  const result = wholeTableClipboardImport(
    clipboardData.getData("text/html"),
    clipboardData.getData("text/plain"),
  );
  if (result.kind === "table" || result.kind === "plain") {
    if (editor.listSelections().length !== 1) return "blocked-boundary";
    const source = editor.getValue();
    const from = editor.posToOffset(editor.getCursor("from"));
    const to = editor.posToOffset(editor.getCursor("to"));
    const replacement = result.kind === "table" ? result.source : result.text;
    if (!validateDocumentReplacement(source, { from, to }, replacement, result.kind === "table")) return "blocked-boundary";
    editor.replaceSelection(replacement);
  }
  return result.kind;
}

function clipboardWindow(ownerDocument?: Document) {
  if (ownerDocument === undefined) {
    return { navigator, Blob, ClipboardItem: typeof ClipboardItem === "undefined" ? undefined : ClipboardItem };
  }
  const owner = ownerDocument.defaultView;
  if (owner === null || owner.closed) throw new Error("The clipboard window has closed.");
  return owner;
}

export async function copyText(text: string, ownerDocument?: Document): Promise<void> {
  await clipboardWindow(ownerDocument).navigator.clipboard.writeText(text);
}

export type HtmlClipboardMode = "html" | "plain";

export async function copyHtml(html: string, text: string, ownerDocument?: Document): Promise<HtmlClipboardMode> {
  const owner = clipboardWindow(ownerDocument);
  const clipboard = owner.navigator.clipboard;
  if (Platform.isMobileApp || typeof owner.ClipboardItem !== "function" || clipboard.write === undefined) {
    await clipboard.writeText(text);
    return "plain";
  }
  await clipboard.write([new owner.ClipboardItem({
    "text/html": new owner.Blob([html], { type: "text/html" }),
    "text/plain": new owner.Blob([text], { type: "text/plain" }),
  })]);
  return "html";
}
