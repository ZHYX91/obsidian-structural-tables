import { Window } from "happy-dom";
import { JSDOM } from "jsdom";
import MarkdownIt from "markdown-it";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Platform, type Editor } from "obsidian";

import {
  cellClipboardText,
  copyHtml,
  replaceSelectionFromClipboardTable,
  singleCellTextFromClipboardHtml,
  structuralSourceFromClipboardHtml,
  wholeTableClipboardImport,
} from "../src/editor/table-interchange";
import { parseEditableTables } from "../src/core/parser";
import { literalTableCellText } from "../src/core/literal-cell-text";
import { editCellContent } from "../src/core/operations";

const originalDomParser = globalThis.DOMParser;
const originalHtmlTable = globalThis.HTMLTableElement;

function emptySelectionEditor(replaceSelection: (value: string) => void): Editor {
  let source = "";
  return { replaceSelection: (value: string) => { replaceSelection(value); source = value; }, getValue: () => source,
    getCursor: () => ({ line: 0, ch: 0 }), posToOffset: () => 0,
    listSelections: () => [{ anchor: { line: 0, ch: 0 }, head: { line: 0, ch: 0 } }] } as unknown as Editor;
}

describe("whole-table clipboard copy", () => {
  afterEach(() => {
    Platform.isMobileApp = false;
    vi.unstubAllGlobals();
  });

  function clipboard() {
    const write = vi.fn(async (_items: ClipboardItem[]) => {});
    const writeText = vi.fn(async (_text: string) => {});
    class CopyItem {
      constructor(readonly data: Record<string, Blob>) {}
    }
    vi.stubGlobal("navigator", { clipboard: { write, writeText } });
    vi.stubGlobal("ClipboardItem", CopyItem);
    return { write, writeText };
  }

  it("copies complete text on mobile without calling a resolving image-only rich bridge", async () => {
    Platform.isMobileApp = true;
    const { write, writeText } = clipboard();
    const plain = "Name\tNote\nNorth\tFirst Second\nSouth\t";

    await expect(copyHtml("<table><tr><td>North</td></tr></table>", plain)).resolves.toBe("plain");

    expect(write).not.toHaveBeenCalled();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(plain);
  });

  it("propagates mobile text-copy failure rather than falling back to the image bridge", async () => {
    Platform.isMobileApp = true;
    const { write, writeText } = clipboard();
    writeText.mockRejectedValueOnce(new Error("text clipboard unavailable"));

    await expect(copyHtml("<table></table>", "complete text")).rejects.toThrow("text clipboard unavailable");
    expect(write).not.toHaveBeenCalled();
  });

  it("retains both HTML and complete text on the desktop rich clipboard", async () => {
    const { write, writeText } = clipboard();
    const html = '<table><tr><th colspan="2">Group</th></tr></table>';
    const plain = "Group\t\nAlice\t10";

    await expect(copyHtml(html, plain)).resolves.toBe("html");

    expect(writeText).not.toHaveBeenCalled();
    expect(write).toHaveBeenCalledOnce();
    const item = write.mock.calls[0]![0][0] as unknown as { data: Record<string, Blob> };
    expect(Object.keys(item.data)).toEqual(["text/html", "text/plain"]);
    expect(await item.data["text/html"]!.text()).toBe(html);
    expect(await item.data["text/plain"]!.text()).toBe(plain);
  });

  it("retains the desktop plain-text fallback when rich items are unavailable", async () => {
    const { write, writeText } = clipboard();
    vi.stubGlobal("ClipboardItem", undefined);

    await expect(copyHtml("<table></table>", "Name\tValue\nAlice\t10")).resolves.toBe("plain");

    expect(write).not.toHaveBeenCalled();
    expect(writeText).toHaveBeenCalledExactlyOnceWith("Name\tValue\nAlice\t10");
  });

  it("reports plain mode when desktop rich write is unavailable", async () => {
    const { writeText } = clipboard();
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    await expect(copyHtml("<table></table>", "A\tB")).resolves.toBe("plain");
    expect(writeText).toHaveBeenCalledExactlyOnceWith("A\tB");
  });

  it("propagates a rejected desktop rich write without claiming a text fallback", async () => {
    const { write, writeText } = clipboard();
    write.mockRejectedValueOnce(new Error("rich clipboard denied"));
    await expect(copyHtml("<table></table>", "A\tB")).rejects.toThrow("rich clipboard denied");
    expect(writeText).not.toHaveBeenCalled();
  });
});

describe("HTML table clipboard import", () => {
  it.each(["&lt;!--", "%%"])("imports literal comment openers without hiding later rows: %s", (token) => {
    const source = structuralSourceFromClipboardHtml(`<table><tr><th>H</th><th>V</th></tr><tr><td>${token}</td><td>KEEP-1</td></tr><tr><td>B</td><td>KEEP-2</td></tr></table>`)!;
    const dom = new DOMParser().parseFromString(new MarkdownIt({ html: true }).render(source), "text/html");
    expect(dom.querySelectorAll("td")).toHaveLength(4);
    expect(dom.querySelector("td")!.textContent).toBe(token === "%%" ? token : "<!--");
    expect(dom.body.textContent).toContain("KEEP-2");
  });
  it.each([
    "<p>Before</p><table><tr><td>A</td></tr></table><p>After</p>",
    "<table><tr><td>A</td></tr></table><table><tr><td>B</td></tr></table>",
    "<table><caption>Title</caption><tr><td>A</td></tr></table>",
  ])("does not truncate mixed single-cell content: %s", (html) => {
    expect(singleCellTextFromClipboardHtml(html)).toBeNull();
    expect(cellClipboardText(html, "Complete clipboard")).toEqual({ kind: "text", text: "Complete clipboard", fallback: true });
    expect(cellClipboardText(html, "")).toEqual({ kind: "unsupported" });
  });

  it.each([
    "<math><mfrac><mi>a</mi><mi>b</mi></mfrac></math>",
    '<img src="image.png" alt="diagram">',
    '<a href="Note" class="internal-link">Alias</a>',
    '<span class="internal-embed">Title</span>',
    '<input value="data">',
  ])("declines lossy text extraction even when rich HTML has text: %s", (content) => {
    const cell = `<td>Before ${content} after</td>`;
    expect(singleCellTextFromClipboardHtml(cell)).toBeNull();
    expect(structuralSourceFromClipboardHtml(`<table><tr>${cell}<td>B</td></tr></table>`)).toBeNull();
    expect(cellClipboardText(cell, "")).toEqual({ kind: "unsupported" });
    expect(cellClipboardText(cell, "original source")).toEqual({ kind: "text", text: "original source", fallback: true });
  });

  it.each([
    ['<ol start="4"><li>Inspect</li><li value="9">Approve</li></ol>', "4. Inspect\n9. Approve"],
    ["<ul><li>Inspect</li><li>Approve</li></ul>", "• Inspect\n• Approve"],
    ["<dl><dt>Owner</dt><dd>Ada</dd><dt>Status</dt><dd>Open</dd></dl>", "Owner\nAda\nStatus\nOpen"],
    ["<li>Inspect</li><li>Approve</li>", "• Inspect\n• Approve"],
    ["<dt>Owner</dt><dd>Ada</dd>", "Owner\nAda"],
    ["<menu><li>Inspect</li><li>Approve</li></menu>", "• Inspect\n• Approve"],
  ])("preserves list structure from the complete clipboard text: %s", (list, text) => {
    const cell = `<td>${list}</td>`;
    const html = "<table><tr><th>Steps</th><th>Owner</th></tr><tr>" + cell + "<td>Ada</td></tr></table>";
    const complete = "Steps\tOwner\n" + text + "\tAda";
    expect(wholeTableClipboardImport(html, complete)).toEqual({ kind: "plain", text: complete });
    expect(wholeTableClipboardImport(html, "")).toEqual({ kind: "blocked-unsafe-text" });
    expect(cellClipboardText(cell, text)).toEqual({ kind: "text", text, fallback: true });
    expect(cellClipboardText(cell, "")).toEqual({ kind: "unsupported" });
  });

  it("distinguishes intentionally empty cells from missing data and prefers meaningful plain text", () => {
    expect(cellClipboardText("<td></td>", "")).toEqual({ kind: "empty" });
    expect(cellClipboardText("<td></td>", "preserve me")).toEqual({ kind: "text", text: "preserve me", fallback: true });
    expect(cellClipboardText("", "")).toEqual({ kind: "unsupported" });
    expect(cellClipboardText("", "plain")).toEqual({ kind: "text", text: "plain", fallback: false });
    expect(cellClipboardText("<td>A<br>B</td>", '"A\nB"\r\n')).toEqual({ kind: "text", text: "A\nB", fallback: false });
  });

  it("preserves nonbreaking HTML spaces in cells and at Markdown cell edges", () => {
    const html = `<table>
      <tr><th>Case</th><th>Value</th></tr>
      <tr><td>Inside</td><td>A&nbsp;&nbsp;B</td></tr>
      <tr><td>Edges</td><td>&nbsp;A&nbsp;</td></tr>
      <tr><td>Only spaces</td><td>&nbsp;&nbsp;</td></tr>
      <tr><td>Narrow</td><td>\u202fX\u202f</td></tr>
      <tr><td>Code</td><td>\`A&nbsp;B\`</td></tr>
    </table>`;
    const source = structuralSourceFromClipboardHtml(html);
    expect(source).not.toBeNull();
    const table = parseEditableTables(source!).tables[0]!;
    expect(table.valid).toBe(true);
    expect(table.rows[1]?.cells[1]?.content).toBe("A&#160;&#160;B");
    expect(table.rows[2]?.cells[1]?.content).toBe("&#160;A&#160;");
    expect(table.rows[3]?.cells[1]?.content).toBe("&#160;&#160;");
    expect(table.rows[4]?.cells[1]?.content).toBe("&#8239;X&#8239;");
    expect(table.rows[5]?.cells[1]?.content).toBe("&#96;A&#160;B&#96;");

    const rendered = new DOMParser().parseFromString(new MarkdownIt({ html: true }).render(source!), "text/html");
    const rows = rendered.querySelectorAll<HTMLTableRowElement>("tr");
    expect(rows[1]?.cells[1]?.textContent).toBe("A\u00a0\u00a0B");
    expect(rows[2]?.cells[1]?.textContent).toBe("\u00a0A\u00a0");
    expect(rows[3]?.cells[1]?.textContent).toBe("\u00a0\u00a0");
    expect(rows[4]?.cells[1]?.textContent).toBe("\u202fX\u202f");
    expect(rows[5]?.cells[1]?.textContent).toBe("`A\u00a0B`");
  });

  it.each([
    ["&nbsp;A&nbsp;", "\u00a0A\u00a0", "&#160;A&#160;"],
    ["&nbsp;&nbsp;", "\u00a0\u00a0", "&#160;&#160;"],
    ["&#8199;A&#8199;", "\u2007A\u2007", "&#8199;A&#8199;"],
    ["&#8239;A&#8239;", "\u202fA\u202f", "&#8239;A&#8239;"],
  ])("retains HTML single-cell paste %s after commit and reopening", (html, text, expected) => {
    const imported = cellClipboardText(`<td>${html}</td>`, text);
    expect(imported).toEqual({ kind: "text", text, fallback: false });
    if (imported.kind !== "text") throw new Error("Expected an HTML cell draft");
    const original = "| Value | Guard |\n| --- || --- |\n| original | KEEP |";
    const table = parseEditableTables(original).tables[0]!;
    const committed = editCellContent(table, 1, 0, imported.text);
    expect(committed.changed).toBe(true);
    const reopened = parseEditableTables(committed.source).tables[0]!;
    expect(reopened.valid).toBe(true);
    expect(reopened.rows[1]?.cells[0]?.content).toBe(expected);
    expect(reopened.rows[1]?.cells[1]?.content).toBe("KEEP");
    expect(editCellContent(reopened, 1, 0, expected).changed).toBe(false);
    const rendered = new DOMParser().parseFromString(new MarkdownIt({ html: true }).render(`| Value | Guard |\n| --- | --- |\n| ${expected} | KEEP |`), "text/html");
    expect(rendered.querySelector("tbody tr")?.firstElementChild?.textContent).toBe(text);
  });

  it.each([
    ["CSS block boundaries", '<td><span style="display:block">First</span><span style="display:block">Second</span></td>', "First\nSecond"],
    ["CSS transformed text", '<td style="text-transform:uppercase">paid</td>', "PAID"],
    ["section boundaries", "<td><section>First</section><section>Second</section></td>", "First\nSecond"],
    ["list wrapper", "<ol><li><table><tr><td>First</td></tr></table></li></ol>", "1. First"],
    ["preformatted whitespace", "<td><pre>A\n  B\tC</pre></td>", "A\n  B\tC"],
    ["inherited whitespace", '<div style="white-space: pre-wrap"><table><tr><td>A\n  B\tC</td></tr></table></div>', "A\n  B\tC"],
    ["preserved newlines", '<td style="white-space: pre-line">A\nB</td>', "A\nB"],
    ["hidden cell text", "<td>Paid<span hidden>voided</span></td>", "Paid"],
    ["variable-backed whitespace", '<td style="--space: pre-wrap; white-space: nowrap var(--space)">First    Last</td>', "First    Last"],
    ["variable-backed visibility", '<td>Paid<span style="--mode: hidden; visibility: var(--mode)"> VOID</span></td>', "Paid"],
    ["variable-backed content visibility", '<td>Paid<div style="--mode: hidden; content-visibility: var(--mode)"> VOID</div></td>', "Paid"],
    ["collapsed disclosure", "<td><details><summary>Visible</summary>Unpublished</details></td>", "Visible"],
    ["superscript", "<td>x<sup>2</sup></td>", "x²"],
    ["subscript", "<td>H<sub>2</sub>O</td>", "H₂O"],
  ])("falls back to complete plain text for %s", (_name, html, plain) => {
    expect(singleCellTextFromClipboardHtml(html)).toBeNull();
    expect(cellClipboardText(html, plain)).toEqual({ kind: "text", text: plain, fallback: true });
    expect(cellClipboardText(html, "")).toEqual({ kind: "unsupported" });
  });
  it.each([
    ["decorative stylesheet", '<style>td { color: red; background-color: #eef } th { font-weight: bold; }</style>', "", ""],
    ["decorative stylesheet in the body", '<body><style>td { color: red; }</style>', "", ""],
    ["table borders, padding, and width", '<style>table { border-collapse: collapse; width: 100% } td { border: 1px solid #ddd; padding: 4px 8px; }</style>', "", ""],
    ["ordinary inline display", "", "", ' style="display: inline"'],
    ["ordinary cell display", "", ' style="display: table-cell"', ""],
  ])("keeps merged geometry with %s even without a plain-text flavor", (_name, style, cell, span) => {
    const html = `${style}<table><tr><td colspan="2"${cell}><span${span}>Merged</span></td></tr><tr><td>Left</td><td>Right</td></tr></table>`;
    const plain = "Merged\t\nLeft\tRight";
    const imported = wholeTableClipboardImport(html, "");
    expect(imported.kind).toBe("table");
    if (imported.kind !== "table") throw new Error("Expected a merged table");
    const table = parseEditableTables(imported.source).tables[0]!;
    expect(table.rows[0]?.cells[0]?.columnSpan).toBe(2);
    expect(table.rows[1]?.cells.map((value) => value.content)).toEqual(["Left", "Right"]);
    expect(wholeTableClipboardImport(html, plain)).toEqual(imported);
  });

  it("keeps a merged table as the only content inside main and section wrappers", () => {
    const table = '<table><tr><td colspan="2">Merged</td></tr><tr><td>Left</td><td>Right</td></tr></table>';
    const wrapped = `<main><section>${table}</section></main>`;
    const explicitlyBlock = `<main style="display: block"><section style="display: block">${table}</section></main>`;
    const imported = wholeTableClipboardImport(table, "");
    expect(imported.kind).toBe("table");
    expect(wholeTableClipboardImport(wrapped, "")).toEqual(imported);
    expect(wholeTableClipboardImport(wrapped, "Merged\t\nLeft\tRight")).toEqual(imported);
    expect(wholeTableClipboardImport(explicitlyBlock, "")).toEqual(imported);
    expect(wholeTableClipboardImport(`<main><section>Other text${table}</section></main>`, "")).toEqual({ kind: "native" });
  });

  it("accepts clipboard fragment markers, formatting whitespace and safe styles beside a solitary table", () => {
    const table = '<table><tr><td colspan="2">Merged</td></tr><tr><td>Left</td><td>Right</td></tr></table>';
    const html = `<body>
      <style>td { border: 1px solid #ddd; }</style>
      <!--StartFragment--><main> <section>\t${table}\r\n</section> </main><!--EndFragment-->
    </body>`;
    const imported = wholeTableClipboardImport(table, "");
    expect(imported.kind).toBe("table");
    expect(wholeTableClipboardImport(html, "")).toEqual(imported);
    expect(wholeTableClipboardImport(html, "Merged\t\nLeft\tRight")).toEqual(imported);
    const transformed = html.replace("border: 1px solid #ddd", "text-transform: uppercase");
    expect(wholeTableClipboardImport(transformed, "")).toEqual({ kind: "blocked-unsafe-text" });
  });

  it("keeps solitary unwrapped tables and complete list-ancestor fallback", () => {
    const table = "<table><tr><td>A</td><td>B</td></tr></table>";
    const unwrapped = wholeTableClipboardImport(table, "");
    expect(unwrapped.kind).toBe("table");
    expect(wholeTableClipboardImport(`<br>${table}<hr>`, "")).toEqual({ kind: "native" });
    const list = `<ol><li><section>${table}</section></li></ol>`;
    expect(wholeTableClipboardImport(list, "1. A\tB")).toEqual({ kind: "plain", text: "1. A\tB" });
  });

  it.each([
    ["unknown declaration", '<style>td { color: red; mso-special-format: flag }</style>'],
    ["transformed text alongside borders", '<style>td { border: 1px solid #ddd; text-transform: uppercase; }</style>'],
    ["generated text", '<style>td::before { content: attr(data-prefix) }</style>'],
    ["body stylesheet", '<body><style>td[hidden] { display: none; }</style>'],
    ["conditional style", '<style>@media print { td { color: red } }</style>'],
    ["external stylesheet", '<link rel="StyleSheet" href="outside.css">'],
  ])("keeps the complete plain alternative for %s", (_name, style) => {
    const html = `${style}<table><tr><td>Paid</td><td>OK</td></tr></table>`;
    expect(wholeTableClipboardImport(html, "Paid\tOK")).toEqual({ kind: "plain", text: "Paid\tOK" });
    expect(wholeTableClipboardImport(html, "")).toEqual({ kind: "blocked-unsafe-text" });
  });

  it.each([
    ["preserved whitespace", '<table><tr><td style="white-space: pre-wrap">A\n  B\tC</td><td>2</td></tr></table>', "A\n  B\tC\t2"],
    ["inherited whitespace", '<div style="white-space: pre-wrap"><table><tr><td>A\n  B\tC</td><td>2</td></tr></table></div>', "A\n  B\tC\t2"],
    ["preserved newlines", '<table><tr><td style="white-space: pre-line">A\nB</td><td>2</td></tr></table>', "A\nB\t2"],
    ["inline reset of display", '<table><tr><td><div style="all: initial">First</div><div style="all: initial">Second</div></td><td>OK</td></tr></table>', "FirstSecond\tOK"],
    ["heading boundaries", "<table><tr><td><h3>First</h3><h3>Second</h3></td><td>2</td></tr></table>", "First\nSecond\t2"],
  ])("uses complete plain text instead of flattening %s", (_name, html, plain) => {
    expect(structuralSourceFromClipboardHtml(html)).toBeNull();
    expect(wholeTableClipboardImport(html, plain)).toEqual({ kind: "plain", text: plain });
    expect(wholeTableClipboardImport(html, "")).toEqual({ kind: "blocked-unsafe-text" });
  });

  it.each([[0, 2], [1, 2], [2, 2], [99, 2]] as const)(
    "clips HTML rowspan=%i at the row group boundary", (span, expectedColumns) => {
      const html = `<table><tbody><tr><td rowspan="${span}">First</td><td>A</td></tr></tbody><tbody><tr><td>Second</td><td>B</td></tr></tbody></table>`;
      const imported = structuralSourceFromClipboardHtml(html);
      expect(imported).not.toBeNull();
      const parsed = parseEditableTables(imported!).tables[0]!;
      expect(parsed.valid).toBe(true);
      expect(parsed.columnCount).toBe(expectedColumns);
      expect(parsed.rows[0]?.cells[0]?.content).toBe("First");
      expect(parsed.rows[1]?.cells[0]?.content).toBe("Second");
      expect(parsed.rows[1]?.cells[1]?.content).toBe("B");
    },
  );

  beforeEach(() => {
    const window = new Window();
    globalThis.DOMParser = window.DOMParser as unknown as typeof DOMParser;
    globalThis.HTMLTableElement = window.HTMLTableElement as unknown as typeof HTMLTableElement;
  });

  afterEach(() => {
    globalThis.DOMParser = originalDomParser;
    globalThis.HTMLTableElement = originalHtmlTable;
  });

  it.each(["0", "00", "000"])(
    "preserves rowspan=%s through the remainder of its row group without trusting the DOM getter",
    (rowspan) => {
      const source = structuralSourceFromClipboardHtml(`<table>
        <thead><tr><th>Group</th><th>Value</th></tr></thead>
        <tbody>
          <tr><td rowspan="${rowspan}">North</td><td>A</td></tr>
          <tr><td>B</td></tr>
        </tbody>
      </table>`);
      const parsed = parseEditableTables(source ?? "").tables[0]!;
      expect(parsed.rows[1]?.cells[0]?.rowSpan).toBe(2);
      expect(parsed.rows[2]?.cells[0]?.covered).toBe(true);
      expect(parsed.rows[2]?.cells[1]?.content).toBe("B");
    },
  );

  it("keeps an ordinary positive rowspan bounded to its declared count", () => {
    const source = structuralSourceFromClipboardHtml(`<table>
      <thead><tr><th>Group</th><th>Value</th></tr></thead>
      <tbody>
        <tr><td rowspan="2">North</td><td>A</td></tr>
        <tr><td>B</td></tr>
        <tr><td>South</td><td>C</td></tr>
      </tbody>
    </table>`);
    const parsed = parseEditableTables(source ?? "").tables[0]!;
    expect(parsed.rows[1]?.cells[0]?.rowSpan).toBe(2);
    expect(parsed.rows[2]?.cells[0]?.covered).toBe(true);
    expect(parsed.rows[3]?.cells[0]?.content).toBe("South");
    expect(parsed.rows[3]?.cells[1]?.content).toBe("C");
  });

  it.each([
    ["missing", ""],
    ["empty", 'rowspan=""'],
    ["non-numeric", 'rowspan="invalid"'],
    ["negative", 'rowspan="-1"'],
    ["signed zero", 'rowspan="+0"'],
    ["hex-like zero", 'rowspan="0x0"'],
  ])("does not reinterpret a %s rowspan attribute as zero-span", (_name, attribute) => {
    const source = structuralSourceFromClipboardHtml(`<table>
      <thead><tr><th>Group</th><th>Value</th></tr></thead>
      <tbody>
        <tr><td ${attribute}>North</td><td>A</td></tr>
        <tr><td>South</td><td>B</td></tr>
      </tbody>
    </table>`);
    const parsed = parseEditableTables(source ?? "").tables[0]!;
    expect(parsed.rows[1]?.cells[0]?.rowSpan).toBe(1);
    expect(parsed.rows[2]?.cells[0]?.covered).toBe(false);
    expect(parsed.rows[2]?.cells[0]?.content).toBe("South");
    expect(parsed.rows[2]?.cells[1]?.content).toBe("B");
  });

  it("keeps rowspan=0 within one tbody instead of crossing into the next row group", () => {
    const source = structuralSourceFromClipboardHtml(`<table>
      <thead><tr><th>Group</th><th>Value</th></tr></thead>
      <tbody><tr><td rowspan="0">First</td><td>A</td></tr></tbody>
      <tbody><tr><td>Second</td><td>B</td></tr></tbody>
    </table>`);
    const parsed = parseEditableTables(source ?? "").tables[0]!;
    expect(parsed.rows[1]?.cells[0]?.content).toBe("First");
    expect(parsed.rows[2]?.cells[0]?.content).toBe("Second");
    expect(parsed.rows[2]?.cells[0]?.covered).toBe(false);
  });

  it("preserves rowspan, colspan, column headers, and row headers", () => {
    const source = structuralSourceFromClipboardHtml(`<table>
      <thead>
        <tr><th rowspan="2">Region</th><th colspan="2">Sales</th></tr>
        <tr><th>Q1</th><th>Q2</th></tr>
      </thead>
      <tbody>
        <tr><th rowspan="2">North</th><td>10</td><td>12</td></tr>
        <tr><td>8</td><td>11</td></tr>
      </tbody>
    </table>`);
    expect(source).toBe(`| Region  | Sales | <   |
| ^       | Q1    | Q2  |
| ---    || ---   | --- |
| North   | 10    | 12  |
| ^       | 8     | 11  |`);
    const parsed = parseEditableTables(source ?? "").tables[0];
    expect(parsed?.valid).toBe(true);
    expect(parsed?.headerRowCount).toBe(2);
    expect(parsed?.rowHeaderColumnCount).toBe(1);
  });

  it("keeps an empty tbody row in a headerless HTML table as data", () => {
    const source = structuralSourceFromClipboardHtml(
      "<table><tbody><tr></tr><tr><td>A</td><td>B</td></tr></tbody></table>",
    );
    const table = parseEditableTables(source ?? "").tables[0]!;
    expect(table.valid).toBe(true);
    expect(table.headerRowCount).toBe(0);
    expect(table.rows).toHaveLength(2);
    expect(table.rows[0]?.cells.map((cell) => cell.content)).toEqual(["", ""]);
    expect(table.rows[1]?.cells.map((cell) => cell.content)).toEqual(["A", "B"]);
  });

  it("still respects an explicit empty thead row", () => {
    const source = structuralSourceFromClipboardHtml(
      "<table><thead><tr></tr></thead><tbody><tr><td>A</td><td>B</td></tr></tbody></table>",
    );
    const table = parseEditableTables(source ?? "").tables[0]!;
    expect(table.valid).toBe(true);
    expect(table.headerRowCount).toBe(1);
    expect(table.rows).toHaveLength(2);
  });

  it("keeps pasted HTML with only td cells headerless", () => {
    const source = structuralSourceFromClipboardHtml(
      "<table><tr><td>A</td><td>B</td></tr><tr><td>1</td><td>2</td></tr></table>",
    );
    expect(source).toBe("| --- | --- |\n| A   | B   |\n| 1   | 2   |");
    expect(parseEditableTables(source ?? "").tables[0]).toMatchObject({
      structural: true,
      valid: true,
      headerRowCount: 0,
    });
  });

  it("keeps semantic tbody th cells as row headers without inventing column headers", () => {
    const source = structuralSourceFromClipboardHtml(
      "<table><tbody><tr><th>A</th><td>1</td></tr><tr><th>B</th><td>2</td></tr></tbody></table>",
    );
    expect(parseEditableTables(source ?? "").tables[0]).toMatchObject({
      valid: true,
      headerRowCount: 0,
      rowHeaderColumnCount: 1,
    });
    expect(source?.split("\n")[0]).toContain("||");
  });

  it("preserves browser and spreadsheet cell line breaks as canonical br tags", () => {
    const html = `<table>
      <tr><th>Name</th><th>Note</th></tr>
      <tr><td>Alice</td><td>First<br style="display: inline">Second<br/>Third<br />Fourth</td></tr>
      <tr><td>Bob</td><td><div>Line one</div><div>Line two</div></td></tr>
    </table>`;
    const source = structuralSourceFromClipboardHtml(html);

    expect(source).toBe(`| Name  | Note                               |
| ---   | ---                                |
| Alice | First<br>Second<br>Third<br>Fourth |
| Bob   | Line one<br>Line two               |`);
    expect(structuralSourceFromClipboardHtml(`<main><section>${html}</section></main>`)).toBe(source);
  });

  it("preserves HTML cell pipes and Wiki-looking text literally", () => {
    const source = structuralSourceFromClipboardHtml(`<table>
      <tr><th>Name</th><th>Note</th></tr>
      <tr><td>Alice</td><td>[[Target|Alias]] | literal</td></tr>
    </table>`);
    const parsed = parseEditableTables(source ?? "").tables[0];

    expect(parsed?.columnCount).toBe(2);
    const html = new MarkdownIt({ html: true }).render(source!);
    const cell = new DOMParser().parseFromString(html, "text/html").querySelectorAll("td")[1]!;
    expect(cell.textContent).toBe("[[Target|Alias]] | literal");
    expect(cell.querySelector("a,code")).toBeNull();
  });

  it.each([false, true])("imports code pipes for native and structural ownership: structural=%s", (structural) => {
    const tick = String.fromCharCode(96);
    const tag = structural ? "th" : "td";
    const source = structuralSourceFromClipboardHtml(
      "<table><tr><th>H</th><th>V</th></tr><tr><" + tag + ">" +
      tick + "a|b" + tick + "</" + tag + "><td>KEEP</td></tr></table>");
    const parsed = parseEditableTables(source ?? "").tables[0]!;
    expect(parsed).toMatchObject({ valid: true, columnCount: 2, structural });
    expect(parsed.rows[1]?.cells[0]?.content).toBe(literalTableCellText(tick + "a|b" + tick));
    expect(parsed.rows[1]?.cells[1]?.content).toBe("KEEP");
    expect(new MarkdownIt({ html: true }).renderInline(parsed.rows[1]!.cells[0]!.content)).toBe(tick + "a|b" + tick);
    if (!structural) {
      const rendered = new MarkdownIt({ html: true }).render(source!);
      expect(rendered).toContain("<td>" + tick + "a|b" + tick + "</td>");
      expect(rendered).toContain("<td>KEEP</td>");
      expect((rendered.match(/<td>/gu) ?? []).length).toBe(2);
    }
  });

  it.each([1, 2, 3])("preserves 0–7 code slashes in native HTML import using %i backticks", (ticks) => {
    const fence = String.fromCharCode(96).repeat(ticks);
    for (let count = 0; count <= 7; count += 1) {
      const visible = "a" + "\\".repeat(count) + "|b & <c>";
      const escaped = visible.replace(/&/gu, "&amp;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;");
      const source = structuralSourceFromClipboardHtml("<table><tr><th>H</th><th>V</th></tr><tr><td>"
        + fence + escaped + fence + "</td><td>KEEP</td></tr></table>");
      const parsed = parseEditableTables(source ?? "").tables[0]!;
      expect(parsed).toMatchObject({ valid: true, structural: false, columnCount: 2 });
      const native = new MarkdownIt({ html: true }).render(source!);
      const owned = new MarkdownIt({ html: true }).renderInline(parsed.rows[1]!.cells[0]!.content);
      expect(native, source!).toContain("<td>" + fence + escaped + fence + "</td>");
      expect(owned, source!).toBe(fence + escaped + fence);
      expect(native).toContain("<td>KEEP</td>");
      expect((native.match(/<td>/gu) ?? []).length).toBe(2);
    }
  });

  it.each([0, 1, 2, 3] as const)("preserves %i literal slashes from an HTML text cell", (count) => {
    const visible = "a" + "\\".repeat(count) + "|b";
    const source = structuralSourceFromClipboardHtml(
      "<table><tr><th>H</th><th>V</th></tr><tr><td>" + visible + "</td><td>KEEP</td></tr></table>");
    const parsed = parseEditableTables(source ?? "").tables[0]!;
    expect(parsed).toMatchObject({ valid: true, columnCount: 2 });
    expect(parsed.rows[1]?.cells[1]?.content).toBe("KEEP");
    const html = new MarkdownIt({ html: true }).render(source!);
    expect(html).toContain(visible);
  });

  it("refuses mixed prose or multiple tables so native paste can preserve all content", () => {
    expect(structuralSourceFromClipboardHtml("<p>Before</p><table><tr><td>A</td><td>B</td></tr></table>")).toBeNull();
    expect(structuralSourceFromClipboardHtml(
      "<table><tr><td>A</td><td>B</td></tr></table><table><tr><td>C</td><td>D</td></tr></table>",
    )).toBeNull();
  });

  it.each([
    ["mixed prose", "<p>Before</p><table><tr><td>x<sup>2</sup></td><td>2</td></tr></table>", "fallback"],
    ["a rule beside an unwrapped table", "<table><tr><td>A</td><td>B</td></tr></table><hr>", "A\tB"],
    ["a break beside a div-wrapped table", "<div><br><table><tr><td>A</td><td>B</td></tr></table></div>", "\nA\tB"],
    ["an empty list beside an unwrapped table", "<ul><li></li></ul><table><tr><td>A</td><td>B</td></tr></table>", "•\nA\tB"],
    ["a meter beside a div-wrapped table", '<div><table><tr><td>A</td><td>B</td></tr></table><meter value="0.5"></meter></div>', "A\tB"],
    ["a rule beside a list-wrapped table", "<ol><li><table><tr><td>A</td><td>B</td></tr></table><hr></li></ol>", "1. A\tB"],
    ["a nonbreaking space beside an unwrapped table", "&nbsp;<table><tr><td>A</td><td>B</td></tr></table>", "\u00a0A\tB"],
    ["a break before the table inside main", "<main><br><table><tr><td>A</td><td>B</td></tr></table></main>", "\nA\tB"],
    ["a rule after the section containing the table", "<section><table><tr><td>A</td><td>B</td></tr></table></section><hr>", "A\tB"],
    ["an empty list item beside the table inside section", "<section><ol><li></li></ol><table><tr><td>A</td><td>B</td></tr></table></section>", "1.\nA\tB"],
    ["a styled list marker beside the table", '<main><div style="display: list-item"></div><section><table><tr><td>A</td><td>B</td></tr></table></section></main>', "•\nA\tB"],
    ["an empty meter in the table wrapper", '<section><table><tr><td>A</td><td>B</td></tr></table><meter value="0.5"></meter></section>', "A\tB"],
    ["an empty sibling of the table wrapper", "<div></div><main><table><tr><td>A</td><td>B</td></tr></table></main>", "A\tB"],
    ["a nonbreaking space on the table branch", "<main>&nbsp;<div><section><table><tr><td>A</td><td>B</td></tr></table></section></div></main>", "\u00a0A\tB"],
    ["multiple tables", "<table><tr><td>x<sup>2</sup></td><td>2</td></tr></table><table><tr><td>A</td><td>B</td></tr></table>", "fallback"],
    ["superscript plus image", '<table><tr><td>x<sup>2</sup><img src="x.png"></td><td>2</td></tr></table>', "x²\t2"],
    ["superscript plus link", '<table><tr><td>x<sup>2</sup> <a href="https://example.com">source</a></td><td>2</td></tr></table>', "x² source\t2"],
    ["link ancestor", '<a href="https://example.com/source"><table><tr><td>x<sup>2</sup></td><td>2</td></tr></table></a>', "x²\t2"],
    ["embed ancestor", '<div class="internal-embed" src="Source.md"><table><tr><td>x<sup>2</sup></td><td>2</td></tr></table></div>', "x²\t2"],
    ["embed inside cell", '<table><tr><td>x<sup>2</sup><span class="internal-embed" src="figure.svg"></span></td><td>2</td></tr></table>', "x²\t2"],
    ["HTML embed inside cell", '<table><tr><td>x<sup>2</sup><embed src="figure.svg" type="image/svg+xml"></td><td>2</td></tr></table>', "x²\t2"],
    ["HTML embed outside table", '<div><table><tr><td>x<sup>2</sup></td><td>2</td></tr><embed src="figure.svg" type="image/svg+xml"></div>', "x²\t2"],
  ])("leaves %s to native whole-note paste without touching the selection", (_name, html, plain) => {
    expect(wholeTableClipboardImport(html, plain)).toEqual({ kind: "native" });
    expect(wholeTableClipboardImport(html, "")).toEqual({ kind: "native" });
    const replaceSelection = vi.fn();
    const clipboardData = {
      getData: (type: string) => type === "text/html" ? html : plain,
    } as unknown as DataTransfer;
    const editor = emptySelectionEditor(replaceSelection);

    expect(replaceSelectionFromClipboardTable(clipboardData, editor)).toBe("native");
    expect(replaceSelection).not.toHaveBeenCalled();
  });

  it.each([
    ["ordinary div wrapper", "<div><table><tr><td>x<sup>2</sup></td><td>2</td></tr></table></div>", "x²\t2"],
    ["ordinary span wrapper", "<span><table><tr><td>x<sup>2</sup></td><td>2</td></tr></table></span>", "x²\t2"],
    ["superscript", "<table><tr><td>x<sup>2</sup></td><td>2</td></tr></table>", "x²\t2"],
    ["subscript", "<table><tr><td>H<sub>2</sub>O</td><td>water</td></tr></table>", "H₂O\twater"],
    ["negative exponent", "<table><tr><td>x<sup>-2</sup></td><td>2</td></tr></table>", "x⁻²\t2"],
    ["nested superscript", "<table><tr><td>x<sup><span>2</span></sup></td><td>2</td></tr></table>", "x²\t2"],
    ["preformatted whitespace", "<table><tr><td><pre>A\n  B\tC</pre></td><td>2</td></tr></table>", "A\n  B\tC\t2"],
    ["hidden cell text", "<table><tr><td>Paid<span hidden>voided</span></td><td>7</td></tr></table>", "Paid\t7"],
    ["hidden row", '<table><tr style="display:none"><td>old</td></tr><tr><td>new</td></tr></table>', "new"],
  ])("uses the complete plain fallback for a single text-semantic table: %s", (_name, html, plain) => {
    expect(wholeTableClipboardImport(html, plain)).toEqual({ kind: "plain", text: plain });
    const replaceSelection = vi.fn();
    const clipboardData = {
      getData: (type: string) => type === "text/html" ? html : plain,
    } as unknown as DataTransfer;
    const editor = emptySelectionEditor(replaceSelection);

    expect(replaceSelectionFromClipboardTable(clipboardData, editor)).toBe("plain");
    expect(replaceSelection).toHaveBeenCalledOnce();
    expect(replaceSelection).toHaveBeenCalledWith(plain);
  });

  it.each([
    ["superscript", "<table><tr><td>x<sup>2</sup></td><td>2</td></tr></table>"],
    ["subscript", "<table><tr><td>H<sub>2</sub>O</td><td>water</td></tr></table>"],
    ["preformatted text", "<table><tr><td><pre>A\n  B</pre></td><td>2</td></tr></table>"],
    ["hidden cell text", "<table><tr><td>Paid<span hidden>voided</span></td><td>7</td></tr></table>"],
  ])("blocks a single text-semantic table without a plain fallback: %s", (_name, html) => {
    expect(wholeTableClipboardImport(html, "")).toEqual({ kind: "blocked-unsafe-text" });
    const replaceSelection = vi.fn();
    const clipboardData = {
      getData: (type: string) => type === "text/html" ? html : "",
    } as unknown as DataTransfer;
    const editor = emptySelectionEditor(replaceSelection);

    expect(replaceSelectionFromClipboardTable(clipboardData, editor)).toBe("blocked-unsafe-text");
    expect(replaceSelection).not.toHaveBeenCalled();
  });

  it.each([
    ["plain text", "IMPORTANT-PLAIN"],
    ["multiline and surrounding whitespace", "  first line\nsecond line\n  "],
    ["whitespace-only non-empty text", " \n "],
  ])("uses the complete plain fallback for a pure empty table: %s", (_name, plain) => {
    const html = "<table><tr><td></td><td></td></tr></table>";
    expect(wholeTableClipboardImport(html, plain)).toEqual({ kind: "plain", text: plain });
    const replaceSelection = vi.fn();
    const clipboardData = {
      getData: (type: string) => type === "text/html" ? html : plain,
    } as unknown as DataTransfer;
    const editor = emptySelectionEditor(replaceSelection);

    expect(replaceSelectionFromClipboardTable(clipboardData, editor)).toBe("plain");
    expect(replaceSelection).toHaveBeenCalledOnce();
    expect(replaceSelection).toHaveBeenCalledWith(plain);
  });

  it("blocks a pure empty HTML table when no plain alternative exists", () => {
    const html = "<table><tr><td></td><td></td></tr></table>";
    expect(wholeTableClipboardImport(html, "")).toEqual({ kind: "blocked-empty" });
    const replaceSelection = vi.fn();
    const clipboardData = {
      getData: (type: string) => type === "text/html" ? html : "",
    } as unknown as DataTransfer;
    const editor = emptySelectionEditor(replaceSelection);

    expect(replaceSelectionFromClipboardTable(clipboardData, editor)).toBe("blocked-empty");
    expect(replaceSelection).not.toHaveBeenCalled();
  });

  it("leaves an entirely empty clipboard native", () => {
    expect(wholeTableClipboardImport("", "")).toEqual({ kind: "native" });
  });

  it("owns a supported whole-note table paste and replaces the selection once", () => {
    const replaceSelection = vi.fn();
    const clipboardData = {
      getData: (type: string) => type === "text/html"
        ? "<table><tr><td>A</td><td>B</td></tr><tr><td>1</td><td>2</td></tr></table>"
        : "A\tB\n1\t2",
    } as unknown as DataTransfer;
    const editor = emptySelectionEditor(replaceSelection);

    expect(wholeTableClipboardImport(
      clipboardData.getData("text/html"),
      clipboardData.getData("text/plain"),
    ).kind).toBe("table");
    expect(replaceSelectionFromClipboardTable(clipboardData, editor)).toBe("table");
    expect(replaceSelection).toHaveBeenCalledOnce();
    expect(replaceSelection.mock.calls[0]?.[0]).toContain("| A");
  });

  it("falls back from non-text rich single cells while preserving truly empty cells", () => {
    expect(singleCellTextFromClipboardHtml(
      "<table><tr><td><mjx-container><svg><path></path></svg></mjx-container></td></tr></table>",
    )).toBeNull();
    expect(singleCellTextFromClipboardHtml("<table><tr><td></td></tr></table>")).toBe("");
  });

  it("returns null for non-tables and one-column tables", () => {
    expect(structuralSourceFromClipboardHtml("<p>Hello</p>")).toBeNull();
    expect(structuralSourceFromClipboardHtml("<table><tr><td>A</td></tr></table>")).toBeNull();
  });

  it("reads spreadsheet cell fragments without TSV quotes or the record terminator", () => {
    expect(singleCellTextFromClipboardHtml("\r\n  <td height=37 class=xl63>First<br\r\n  />\r\n    Second</td>\r\n"))
      .toBe("First\nSecond");
    expect(singleCellTextFromClipboardHtml('<table><tr><td>"Quoted"</td></tr></table>')).toBe('"Quoted"');
    expect(singleCellTextFromClipboardHtml("<td></td>")).toBe("");
    expect(singleCellTextFromClipboardHtml("<tr><td>A</td><td>B</td></tr>")).toBeNull();
    expect(singleCellTextFromClipboardHtml("<p>Ordinary text</p>")).toBeNull();
  });

  it("imports spreadsheet row fragments with their merge geometry", () => {
    const fragment = "<tr><td colspan=2>Group</td></tr><tr><td>A</td><td>B</td></tr>";
    const table = parseEditableTables(structuralSourceFromClipboardHtml(fragment) ?? "").tables[0];
    expect(table?.valid).toBe(true);
    expect(table?.rows[0]?.cells[0]?.columnSpan).toBe(2);
  });

  it("keeps Excel td-only span geometry without inventing column headers", () => {
    const fragment = `<col width=51 span=2><col width=26>
      <tr><td rowspan=2>Region</td><td colspan=2>Sales</td></tr>
      <tr><td>Q1</td><td>Q2</td></tr>
      <tr><td rowspan=2>North</td><td>First</td><td rowspan=2>10</td></tr>
      <tr><td>Second</td></tr>`;
    // Happy DOM incorrectly moves valid COL elements outside TABLE. Use the
    // HTML tree builder here so ownership checks see the browser's colgroup.
    const dom = new JSDOM();
    globalThis.DOMParser = dom.window.DOMParser;
    const table = parseEditableTables(structuralSourceFromClipboardHtml(fragment) ?? "").tables[0];
    dom.window.close();
    expect(table?.valid).toBe(true);
    expect(table?.headerRowCount).toBe(0);
    expect(table?.rows[0]?.cells[0]?.rowSpan).toBe(2);
    expect(table?.rows[0]?.cells[1]?.columnSpan).toBe(2);
    expect(table?.rows[2]?.cells[0]?.rowSpan).toBe(2);
    expect(table?.rows[2]?.cells[2]?.rowSpan).toBe(2);
    expect(table?.rows[3]?.cells[1]?.content).toBe("Second");
  });

  it("clips header spans at thead instead of carrying them into tbody", () => {
    const result = structuralSourceFromClipboardHtml(`<table>
      <thead><tr><th rowspan=2>Region</th><th>Sales</th></tr></thead>
      <tbody><tr><td>10</td></tr></tbody>
    </table>`);
    const parsed = parseEditableTables(result ?? "").tables[0]!;
    expect(parsed).toMatchObject({ valid: true, columnCount: 2, headerRowCount: 1 });
    expect(parsed.rows[1]?.cells[0]?.content).toBe("10");
    expect(parsed.rows[1]?.cells[0]?.covered).toBe(false);
  });
});
