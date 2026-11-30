import { App, Component, MarkdownRenderer } from "obsidian";

import type { TableAppearance } from "../config/settings";
import { formatDelimitedTable, projectStructuralTable, structuralTableToHtml } from "../core/interchange";
import { delimitedTableCellText } from "../core/literal-cell-text";
import type { StructuralTable } from "../core/model";
import { withCellReferences } from "../core/portable-markdown-cell";

const INLINE_TAGS = new Set(["A", "B", "BR", "CODE", "DEL", "EM", "I", "MARK", "S", "STRONG", "SUB", "SUP", "U"]);
const OMIT_TAGS = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT"]);
const BLOCK_CONTENT = "address, article, aside, blockquote, center, dd, details, dialog, dir, div, dl, dt, fieldset, figcaption, figure, footer, form, "
  + "h1, h2, h3, h4, h5, h6, header, hgroup, hr, legend, li, main, menu, nav, ol, pre, section, summary, table, ul";

function hasBlockContent(rendered: HTMLElement): boolean {
  if (rendered.querySelector(BLOCK_CONTENT) !== null) return true;
  const paragraphs = rendered.querySelectorAll("p");
  if (paragraphs.length === 0) return false;
  // A single outer paragraph is the normal Markdown inline-rendering wrapper.
  // Other paragraphs have boundaries that the portable inline writer cannot keep.
  const paragraph = paragraphs[0]!;
  return paragraphs.length !== 1 || paragraph.parentElement !== rendered
    || Array.from(rendered.childNodes).some((node) => node !== paragraph
      && (node.nodeType === 1 || (node.nodeType === 3 && (node.textContent ?? "").trim() !== "")));
}

function appendPortableContent(source: Node, target: Node): void {
  const document = target.ownerDocument!;
  if (source.nodeType === 3) {
    target.appendChild(document.createTextNode(source.textContent ?? ""));
    return;
  }
  if (source.nodeType !== 1) return;
  const element = source as Element;
  if (OMIT_TAGS.has(element.tagName)) return;
  if (element.tagName === "IMG" || element.classList.contains("internal-embed")) {
    target.appendChild(document.createTextNode(element.getAttribute("alt") ?? element.textContent ?? ""));
    return;
  }
  const output = INLINE_TAGS.has(element.tagName) ? document.createElement(element.tagName.toLowerCase()) : target;
  if (output !== target) {
    if (element.tagName === "A") {
      const href = element.getAttribute("href") ?? "";
      if (/^(https?:|mailto:)/iu.test(href)) (output as Element).setAttribute("href", href);
    }
    target.appendChild(output);
  }
  for (const child of source.childNodes) appendPortableContent(child, output);
}

function portableText(node: Node): string {
  if (node.nodeType === 3) return node.textContent ?? "";
  if (node.nodeType === 1 && (node as Element).tagName === "BR") return "\n";
  return Array.from(node.childNodes, portableText).join("");
}

/** Render only portable inline content; never export editor controls or theme CSS. */
export async function renderTableClipboard(
  app: App,
  table: StructuralTable,
  sourcePath: string,
  appearance: TableAppearance,
  direction: "ltr" | "rtl" = "ltr",
  isCurrent: () => boolean = () => true,
  ownerDocument: Document = window.document,
): Promise<{ html: string; text: string }> {
  const document = new DOMParser().parseFromString(structuralTableToHtml(table, `st-${crypto.randomUUID()}`), "text/html");
  const output = document.querySelector("table")!;
  output.dir = direction;
  output.setCssStyles({ borderCollapse: "collapse", color: "#000000", maxWidth: "100%" });
  const textTable: StructuralTable = { ...table, rows: table.rows.map((row) => ({
    ...row, cells: row.cells.map((cell) => ({ ...cell })),
  })) };
  const component = new Component();
  component.load();
  try {
    let index = 0;
    const elements = Array.from(output.querySelectorAll<HTMLTableCellElement>("th, td"));
    for (const row of table.rows) {
      for (const cell of row.cells) {
        if (cell.covered) continue;
        if (!isCurrent()) throw new Error("The table copy was cancelled.");
        const element = elements[index++]!;
        const rendered = ownerDocument.createElement("div");
        await MarkdownRenderer.render(app, withCellReferences(cell.content, table.referenceDefinitions), rendered, sourcePath, component);
        if (!isCurrent()) throw new Error("The table copy was cancelled.");
        element.replaceChildren();
        if (hasBlockContent(rendered)
          || rendered.querySelector("mjx-container, math, svg, img, .internal-embed, .internal-link, video, audio, canvas, iframe, object") !== null
          || Array.from(rendered.querySelectorAll("a[href]")).some((link) => !/^(https?:|mailto:)/iu.test(link.getAttribute("href") ?? ""))) {
          // Keep the original source when inline HTML would lose block boundaries,
          // math semantics or attachment/link references.
          element.textContent = cell.content;
          textTable.rows[cell.row]!.cells[cell.column]!.content = delimitedTableCellText(cell.content);
        } else {
          for (const child of rendered.childNodes) appendPortableContent(child, element);
          textTable.rows[cell.row]!.cells[cell.column]!.content = portableText(element);
        }
        const styles: Partial<CSSStyleDeclaration> = {
          padding: "4pt 6pt",
          verticalAlign: "middle",
          textAlign: element.style.textAlign || (direction === "rtl" ? "right" : "left"),
          border: appearance === "grid" ? "0.5pt solid #808080" : "none",
        };
        if (appearance === "three-line") {
          if (cell.row === 0) styles.borderTop = "1.5pt solid #000000";
          if (cell.row + cell.rowSpan === table.rows.length) styles.borderBottom = "1.5pt solid #000000";
          else if (cell.row < table.headerRowCount) {
            if (cell.row + cell.rowSpan === table.headerRowCount) styles.borderBottom = "1pt solid #000000";
            else if (cell.columnSpan > 1) styles.borderBottom = "0.5pt solid #000000";
          }
        }
        element.setCssStyles(styles);
      }
    }
    const projection = projectStructuralTable(textTable, { generateColumnNames: false });
    return { html: output.outerHTML, text: formatDelimitedTable(projection, "\t", table.headerRowCount > 0) };
  } finally {
    component.unload();
  }
}
