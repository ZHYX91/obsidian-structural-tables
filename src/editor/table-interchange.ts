import { Platform, type Editor } from "obsidian";

import type { ImportedHtmlRow } from "../core/interchange";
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
  return table === null ? null : { document, table };
}

const HARD_UNSUPPORTED_CONTENT = "svg, math, mjx-container, img, embed, .internal-embed, a[href], video, audio, canvas, iframe, object, input, textarea, select, button, script";
const TEXT_SEMANTIC_WRAPPERS = "code, pre, sup, sub, ol, ul, menu, li, dl, dt, dd, details, summary, dialog, h1, h2, h3, h4, h5, h6, aside, header, footer, nav, figure, figcaption, fieldset, legend, hr, q, ruby, rt, rp";
const TABLE_SECTION_WRAPPERS = "section, main";
const TEXT_SEMANTIC_CONTENT = `${TEXT_SEMANTIC_WRAPPERS}, ${TABLE_SECTION_WRAPPERS}`;

const TEXT_NEUTRAL_STYLESHEET_PROPERTIES = new Set([
  "color", "background-color", "border", "border-top", "border-right", "border-bottom", "border-left",
  "border-collapse", "border-spacing", "border-color", "border-top-color", "border-right-color",
  "border-bottom-color", "border-left-color", "border-style", "border-top-style", "border-right-style",
  "border-bottom-style", "border-left-style", "border-width", "border-top-width", "border-right-width",
  "border-bottom-width", "border-left-width", "padding", "padding-top", "padding-right", "padding-bottom",
  "padding-left", "width", "min-width", "max-width", "font-style", "font-weight", "text-decoration",
  "text-decoration-color", "text-decoration-line", "text-decoration-style", "text-decoration-thickness",
]);
const DEFAULT_ELEMENT_DISPLAY: Readonly<Record<string, string>> = {
  MAIN: "block", SECTION: "block",
  TABLE: "table", THEAD: "table-header-group", TBODY: "table-row-group", TFOOT: "table-footer-group",
  TR: "table-row", TD: "table-cell", TH: "table-cell", COL: "table-column", COLGROUP: "table-column-group",
};
const INLINE_TEXT_ELEMENTS = new Set(["B", "BR", "EM", "I", "MARK", "S", "SMALL", "SPAN", "STRONG", "U"]);

function isTextNeutralStylesheet(source: string): boolean {
  // Verify only simple, self-contained rules. Detached parsing cannot resolve
  // imports, nested rules or unknown declarations from the source application.
  if (/[@'"]/u.test(source) || source.includes("\\") || source.includes("/*")) return false;
  const blocks = source.split("}");
  if (blocks.pop()?.trim() !== "") return false;
  return blocks.every((block) => {
    const rule = /^([^{}]+)\{([^{}]*)$/u.exec(block);
    if (rule === null || rule[1]!.trim() === "") return false;
    return rule[2]!.split(";").every((declaration) => {
      const match = /^\s*([a-z-]+)\s*:/iu.exec(declaration);
      return declaration.trim() === "" || (match !== null && TEXT_NEUTRAL_STYLESHEET_PROPERTIES.has(match[1]!.toLowerCase()));
    });
  });
}

function changesDefaultDisplay(element: HTMLElement): boolean {
  const display = element.style.display.trim().toLowerCase();
  if (display === "") return false;
  const tag = element.tagName;
  if (INLINE_TEXT_ELEMENTS.has(tag)) return display !== "inline";
  if (HTML_BLOCK_ELEMENTS.has(tag)) return display !== "block";
  return display !== DEFAULT_ELEMENT_DISPLAY[tag];
}

export function hasUnrepresentedTextStyles(table: HTMLTableElement): boolean {
  const document = table.ownerDocument;
  if (document.querySelector("link[rel~='stylesheet' i]") !== null
    || Array.from(document.querySelectorAll("style")).some((style) => !isTextNeutralStylesheet(style.textContent ?? ""))) return true;
  const ancestors: HTMLElement[] = [];
  for (let element = table.parentElement; element !== null; element = element.parentElement) ancestors.push(element);
  // Include inherited styles and hidden descendants: flattening their source
  // can join separate lines, change case, or reveal text absent from selection.
  return [table, ...ancestors, ...table.querySelectorAll<HTMLElement>("[style], [hidden]")].some((element) => {
    const style = element.style;
    const whiteSpace = style.whiteSpace.trim().toLowerCase();
    const collapse = style.getPropertyValue("white-space-collapse").trim();
    const content = style.getPropertyValue("content").trim();
    const visibility = style.visibility.trim().toLowerCase();
    const contentVisibility = style.getPropertyValue("content-visibility").trim().toLowerCase();
    return element.hasAttribute("hidden") || changesDefaultDisplay(element) || style.getPropertyValue("all") !== ""
      || ["hidden", "collapse"].includes(visibility)
      || (style.textTransform !== "" && style.textTransform !== "none")
      || contentVisibility === "hidden"
      || (content !== "" && content !== "none" && content !== "normal")
      || (collapse !== "" && collapse !== "collapse")
      // Detached CSSOM cannot resolve custom properties that control visible text.
      || [whiteSpace, visibility, contentVisibility].some((value) => value.includes("var("))
      || whiteSpace === "pre" || whiteSpace === "pre-wrap" || whiteSpace === "pre-line" || whiteSpace === "break-spaces";
  });
}

function hasHardUnsupportedCellContent(table: HTMLTableElement): boolean {
  return table.matches(HARD_UNSUPPORTED_CONTENT)
    || table.querySelector(HARD_UNSUPPORTED_CONTENT) !== null
    || Array.from(table.querySelectorAll("caption")).some((caption) => (caption.textContent ?? "").trim() !== "");
}

function needsPlainTextAlternative(table: HTMLTableElement): boolean {
  // An otherwise empty main/section wrapper adds no text to the table. Inside
  // a cell those elements can separate text, and list wrappers can add markers.
  return table.querySelector(TEXT_SEMANTIC_CONTENT) !== null || table.closest(TEXT_SEMANTIC_WRAPPERS) !== null
    || hasUnrepresentedTextStyles(table);
}

function isIgnorableTableSibling(node: Node): boolean {
  if (node.nodeType === 8) return true;
  if (node.nodeType === 3) return !/[^\t\n\f\r ]/u.test(node.textContent ?? "");
  return node.nodeType === 1 && (node as Element).tagName === "STYLE";
}

function hasContentBesideTableBranch(table: HTMLTableElement, body: HTMLElement): boolean {
  let branch: Element = table;
  while (branch !== body) {
    const parent: HTMLElement | null = branch.parentElement;
    if (parent === null || Array.from(parent.childNodes).some((node) => node !== branch && !isIgnorableTableSibling(node))) {
      return true;
    }
    branch = parent;
  }
  return false;
}

function hasMeaningfulContentOutsideTable({ document, table }: ClipboardTable): boolean {
  if (document.querySelectorAll("table").length !== 1) return true;
  // Check the complete HTML payload before removing the table so rich meaning
  // carried by the table itself, an ancestor wrapper, or outside content is not
  // lost by a plain-text fallback.
  if (document.querySelector(HARD_UNSUPPORTED_CONTENT) !== null) return true;
  // A sectioning wrapper can contribute independent content even when a sibling
  // element has no textContent. The clipboard stylesheet is checked separately.
  if (table.closest(TABLE_SECTION_WRAPPERS) !== null && table.closest(TEXT_SEMANTIC_WRAPPERS) === null) {
    return hasContentBesideTableBranch(table, document.body);
  }
  const clone = document.body.cloneNode(true) as HTMLElement;
  clone.querySelector("table")?.remove();
  for (const stylesheet of clone.querySelectorAll("style")) stylesheet.remove();
  return (clone.textContent ?? "").trim() !== "";
}

export function singleCellTextFromClipboardHtml(html: string): string | null {
  const parsed = parsedClipboardTable(html);
  if (parsed === null || hasMeaningfulContentOutsideTable(parsed)
    || hasHardUnsupportedCellContent(parsed.table) || needsPlainTextAlternative(parsed.table)) return null;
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

function clipboardTableRows(table: HTMLTableElement): ImportedHtmlRow[] {
  // DOM table.rows keeps each row group contiguous. Locate its end once,
  // including for the zero span that extends to the end of this group.
  const sourceRows = Array.from(table.rows);
  let groupEnd = 0;
  return sourceRows.map((row, index) => {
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
}

export function structuralSourceFromClipboardHtml(html: string): string | null {
  const result = wholeTableClipboardImport(html, "");
  return result.kind === "table" ? result.source : null;
}

export type WholeTableClipboardImport =
  | { kind: "table"; source: string }
  | { kind: "plain"; text: string }
  | { kind: "blocked-empty" }
  | { kind: "blocked-unsafe-text" }
  | { kind: "blocked-boundary" }
  | { kind: "blocked-write" }
  | { kind: "blocked-size" }
  | { kind: "native" };

/** Classify the complete clipboard payload before taking ownership of a note-level paste. */
export function wholeTableClipboardImport(html: string, plain: string): WholeTableClipboardImport {
  const parsed = parsedClipboardTable(html);
  if (parsed === null || hasMeaningfulContentOutsideTable(parsed)
    || hasHardUnsupportedCellContent(parsed.table)) return { kind: "native" };
  const { table } = parsed;
  if (needsPlainTextAlternative(table)) {
    if (table.querySelector("td, th") === null) return { kind: "native" };
    return plain !== "" ? { kind: "plain", text: plain } : { kind: "blocked-unsafe-text" };
  }
  const rows = clipboardTableRows(table);
  const imported = importedHtmlTableToStructuralSource(rows);
  if (imported.kind === "too-large") return { kind: "blocked-size" };
  if (rows.some((row) => row.cells.some((cell) => cell.text !== ""))) {
    return imported.kind === "table" ? imported : { kind: "native" };
  }
  if (rows.some((row) => row.cells.length > 0)) {
    return plain !== "" ? { kind: "plain", text: plain } : { kind: "blocked-empty" };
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
  isCurrent: () => boolean = () => true,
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
    if (!isCurrent() || editor.getValue() !== source) return "blocked-write";
    try { editor.replaceSelection(replacement); }
    catch { return "blocked-write"; }
    if (!isCurrent() || editor.getValue() !== source.slice(0, from) + replacement + source.slice(to)) return "blocked-write";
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
