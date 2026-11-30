// @vitest-environment happy-dom
import MarkdownIt from "markdown-it";
import { App, Component, MarkdownRenderer, Platform } from "obsidian";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { parseEditableTables } from "../src/core/parser";
import { structuralTableToDelimited } from "../src/core/interchange";
import { copyHtml, structuralSourceFromClipboardHtml } from "../src/editor/table-interchange";
import { renderTableClipboard } from "../src/rendering/table-clipboard";

const source = `| Region | Sales | < |
| ^ | Q1 | Q2 |
| --- || --- | ---: |
| North | Rich | 12 |
| ^ | 8 | 11 |`;

beforeAll(() => {
  HTMLElement.prototype.setCssStyles = function setCssStyles(styles: Partial<CSSStyleDeclaration>): void {
    Object.assign(this.style, styles);
  };
});

afterEach(() => {
  Platform.isMobileApp = false;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("portable table clipboard", () => {
  it("keeps imported literal entities and tag spellings in HTML and both clipboard text alternatives", async () => {
    const markdown = new MarkdownIt({ html: true });
    vi.spyOn(MarkdownRenderer, "render").mockImplementation(async (_app, value, element) => {
      element.innerHTML = `<p>${markdown.renderInline(value)}</p>`;
    });
    const source = structuralSourceFromClipboardHtml("<table><tr><td>&amp;#38;</td><td>&lt;br&gt;</td></tr></table>")!;
    const table = parseEditableTables(source).tables[0]!;
    const result = await renderTableClipboard(new App(), table, "Note.md", "theme");
    const html = new DOMParser().parseFromString(result.html, "text/html");
    expect([...html.querySelectorAll("td")].map((cell) => cell.textContent)).toEqual(["&#38;", "<br>"]);
    const plain = "&#38;\t<br>";
    expect(structuralTableToDelimited(table, "\t")).toBe(plain);

    const write = vi.spyOn(navigator.clipboard, "write").mockResolvedValue();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const richItem = vi.fn(function ClipboardItem(_items: Record<string, Blob>) {});
    vi.stubGlobal("ClipboardItem", richItem);
    expect(await copyHtml(result.html, result.text)).toBe("html");
    const flavors = richItem.mock.calls[0]![0];
    expect(await flavors["text/html"]!.text()).toBe(result.html);
    expect(await flavors["text/plain"]!.text()).toBe(plain);
    expect(write).toHaveBeenCalledOnce();

    Platform.isMobileApp = true;
    expect(await copyHtml(result.html, result.text)).toBe("plain");
    expect(writeText).toHaveBeenCalledExactlyOnceWith(plain);
    expect(write).toHaveBeenCalledOnce();
  });

  it("preserves RTL visual columns and explicit physical alignment while TSV stays in source order", async () => {
    vi.spyOn(MarkdownRenderer, "render").mockImplementation(async (_app, text, element) => { element.textContent = text; });
    const input = "| Region | Text | Number |\n| --- || :--- | ---: |\n| North | مرحبا ABC | 12 |";
    const result = await renderTableClipboard(new App(), parseEditableTables(input).tables[0]!, "Note.md", "grid", "rtl");
    const doc = new DOMParser().parseFromString(result.html, "text/html");
    expect(doc.querySelector("table")?.dir).toBe("rtl");
    const cells = [...doc.querySelectorAll<HTMLTableCellElement>("tbody tr > *")];
    expect(cells.map((cell) => cell.textContent)).toEqual(["North", "مرحبا ABC", "12"]);
    expect(cells.map((cell) => cell.style.textAlign)).toEqual(["right", "left", "right"]);
    expect(result.text).toBe("Region\tText\tNumber\nNorth\tمرحبا ABC\t12");
  });
  it("copies the real mobile TSV projection with sanitized cell whitespace and complete rows", async () => {
    Platform.isMobileApp = true;
    vi.spyOn(MarkdownRenderer, "render").mockImplementation(async (_app, text, element) => {
      if (text === "Rich") element.innerHTML = "<strong>中文😊</strong><br>First\tSecond\r\nThird";
      else element.textContent = text;
    });
    const write = vi.spyOn(navigator.clipboard, "write").mockResolvedValue();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const richItem = vi.fn(() => { throw new Error("mobile image-only rich bridge"); });
    vi.stubGlobal("ClipboardItem", richItem);
    const table = parseEditableTables(source.replace("| North | Rich | 12 |", "| North | Rich |  |" )).tables[0]!;

    const rendered = await renderTableClipboard(new App(), table, "Note.md", "grid");
    await copyHtml(rendered.html, rendered.text);

    expect(rendered.html).toContain("<br>");
    expect(writeText).toHaveBeenCalledExactlyOnceWith("Region\tSales / Q1\tSales / Q2\nNorth\t中文😊 First Second Third\t\nNorth\t8\t11");
    expect(write).not.toHaveBeenCalled();
    expect(richItem).not.toHaveBeenCalled();
  });

  it.each(["theme", "grid", "three-line"] as const)("keeps portable layout and column alignment in %s exports", async (appearance) => {
    vi.spyOn(MarkdownRenderer, "render").mockImplementation(async (_app, text, element) => {
      element.textContent = text;
    });
    const result = await renderTableClipboard(new App(), parseEditableTables(source).tables[0]!, "", appearance);
    const document = new DOMParser().parseFromString(result.html, "text/html");
    const table = document.querySelector("table")!;
    expect(table.style.borderCollapse).toBe("collapse");
    expect(table.style.color).toBe("#000000");
    expect(table.style.maxWidth).toBe("100%");
    for (const cell of table.querySelectorAll<HTMLTableCellElement>("th, td")) {
      expect(cell.style.padding).toBe("4pt 6pt");
      expect(cell.style.verticalAlign).toBe("middle");
      expect(cell.style.textAlign).toBe(cell.textContent === "Q2" || cell.textContent === "12" || cell.textContent === "11" ? "right" : "left");
      expect(cell.style.borderLeftStyle).toBe(appearance === "grid" ? "solid" : "none");
    }
  });

  it("keeps semantic spans and rich inline content with a readable plain-text alternative", async () => {
    vi.spyOn(MarkdownRenderer, "render").mockImplementation(async (_app, text, element) => {
      element.innerHTML = text === "Rich"
        ? '<p><strong>Bold</strong> <a href="https://example.com" class="external-link">Link</a><br><code>a|b</code></p>'
        : text;
    });
    const unload = vi.spyOn(Component.prototype, "unload");
    const result = await renderTableClipboard(new App(), parseEditableTables(source).tables[0]!, "Note.md", "grid");
    const document = new DOMParser().parseFromString(result.html, "text/html");
    expect(document.querySelector("thead th")?.getAttribute("rowspan")).toBe("2");
    expect(document.querySelector("thead th[colspan]")?.id).not.toBe("");
    expect(document.querySelector("tbody th")?.getAttribute("headers"))
      .toBe(document.querySelector("thead th")?.id);
    expect(document.querySelector('[scope="colgroup"], [scope="rowgroup"]')).toBeNull();
    expect(document.querySelector("strong")?.textContent).toBe("Bold");
    expect(document.querySelector("a")?.getAttribute("href")).toBe("https://example.com");
    expect(document.querySelector("code")?.textContent).toBe("a|b");
    expect(document.querySelector("img, [class], [href='Note']")).toBeNull();
    expect(result.text).toBe("Region\tSales / Q1\tSales / Q2\nNorth\tBold Link a|b\t12\nNorth\t8\t11");
    expect(unload).toHaveBeenCalledOnce();
  });

  it("uses independent header IDs for multiple tables and repeated whole-table copies", async () => {
    const table = parseEditableTables(source).tables[0]!;
    const other = parseEditableTables(source.replace(/Sales/gu, "Costs")).tables[0]!;
    const copies = await Promise.all([table, other, table].map((candidate) => renderTableClipboard(new App(), candidate, "Note.md", "grid")));
    const document = new DOMParser().parseFromString(copies.map((copy) => copy.html).join("\n"), "text/html");
    const ids = [...document.querySelectorAll("th")].map((cell) => cell.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const cell of document.querySelectorAll("[headers]")) {
      for (const id of cell.getAttribute("headers")!.split(" ").filter(Boolean)) {
        const header = document.getElementById(id);
        expect(header?.tagName).toBe("TH");
        expect(header?.closest("table")).toBe(cell.closest("table"));
      }
    }
  });

  it("falls back to original math source when rendered output is not portable", async () => {
    const mathSource = "| Formula | Value |\n| --- | --- |\n| $E=mc^2$ | 1 |";
    vi.spyOn(MarkdownRenderer, "render").mockImplementation(async (_app, text, element) => {
      if (text === "$E=mc^2$") {
        element.innerHTML = "<mjx-container><svg><path></path></svg></mjx-container>";
      } else {
        element.textContent = text;
      }
    });
    const result = await renderTableClipboard(new App(), parseEditableTables(mathSource).tables[0]!, "", "theme");
    const document = new DOMParser().parseFromString(result.html, "text/html");
    expect(document.querySelector("tbody td")?.textContent).toBe("$E=mc^2$");
    expect(result.text).toContain("$E=mc^2$");
  });

  it.each([
    ['Before ![[image.png]] after', '<p>Before <img src="app://image.png" alt="image"> after</p>'],
    ['[[Note\\|Alias]]', '<a class="internal-link" href="Note">Alias</a>'],
    ['![[Attachment.pdf]]', '<div class="internal-embed">Preview</div>'],
    ['[Local](relative.md)', '<a href="relative.md">Local</a>'],
    ['$\\frac{a}{b}$', '<math><mfrac><mi>a</mi><mi>b</mi></mfrac></math>'],
  ])("keeps the original reference or math source for %s", async (original, rendered) => {
    const input = `| Content | Value |\n| --- | --- |\n| ${original} | 1 |`;
    vi.spyOn(MarkdownRenderer, "render").mockImplementation(async (_app, text, element) => {
      if (text === original) element.innerHTML = rendered;
      else element.textContent = text;
    });
    const result = await renderTableClipboard(new App(), parseEditableTables(input).tables[0]!, "", "theme");
    const document = new DOMParser().parseFromString(result.html, "text/html");
    expect(document.querySelector("tbody td")?.textContent).toBe(original);
    expect(document.querySelector("img, math, .internal-embed, a")).toBeNull();
    expect(result.text).toContain(original);
  });

  it.each([
    "<div>FIRST</div><div>SECOND</div>",
    "<ul><li>FIRST</li><li>SECOND</li></ul>",
    "<ol><li>FIRST</li><li>SECOND</li></ol>",
    "<dt>FIRST</dt><dt>SECOND</dt>",
    "<dd>FIRST</dd><dd>SECOND</dd>",
    "<p>FIRST</p><p>SECOND</p>",
    "<blockquote><p>FIRST</p><p>SECOND</p></blockquote>",
    "<pre>FIRST<br>SECOND</pre>",
    "# FIRST",
    "<table><tr><td>FIRST</td><td>SECOND</td></tr></table>",
  ])("preserves original block content as text in HTML and TSV: %s", async (original) => {
    const markdown = new MarkdownIt({ html: true });
    vi.spyOn(MarkdownRenderer, "render").mockImplementation(async (_app, text, element) => {
      element.innerHTML = markdown.render(text);
    });
    const input = `| Content | Value |\n| --- | --- |\n| ${original} | 1 |`;
    const table = parseEditableTables(input).tables[0]!;
    expect(table.valid).toBe(true);
    const result = await renderTableClipboard(new App(), table, "Note.md", "theme");
    const document = new DOMParser().parseFromString(result.html, "text/html");
    const cell = document.querySelector("tbody td")!;
    expect(cell.textContent).toBe(original);
    expect(cell.childElementCount).toBe(0);
    expect(result.text.split("\n")[1]!.split("\t").map((value) => value.trim())).toEqual([original, "1"]);
    expect(table.source).toBe(input);
  });

  it.each([
    { original: "**FIRST** <span>SECOND</span><br>THIRD", text: "FIRST SECOND THIRD", selector: "strong, br", elements: 2 },
    { original: "<span><strong>FIRST</strong></span><span>SECOND</span>", text: "FIRSTSECOND", selector: "strong", elements: 1 },
    { original: "&lt;div&gt;FIRST&lt;/div&gt;", text: "<div>FIRST</div>", selector: "div", elements: 0 },
  ])("keeps portable inline content and literal HTML-looking text: $original", async ({ original, text, selector, elements }) => {
    const markdown = new MarkdownIt({ html: true });
    vi.spyOn(MarkdownRenderer, "render").mockImplementation(async (_app, value, element) => {
      element.innerHTML = markdown.render(value);
    });
    const input = `| Content | Value |\n| --- | --- |\n| ${original} | 1 |`;
    const table = parseEditableTables(input).tables[0]!;
    const result = await renderTableClipboard(new App(), table, "Note.md", "theme");
    const cell = new DOMParser().parseFromString(result.html, "text/html").querySelector("tbody td")!;
    expect(cell.querySelectorAll(selector)).toHaveLength(elements);
    expect(cell.querySelector("p, span")).toBeNull();
    expect(result.text.split("\n")[1]!.split("\t").map((value) => value.trim())).toEqual([text, "1"]);
    expect(table.source).toBe(input);
  });

  it("exports real three-line borders across the complete header group", async () => {
    const result = await renderTableClipboard(new App(), parseEditableTables(source).tables[0]!, "", "three-line");
    const document = new DOMParser().parseFromString(result.html, "text/html");
    const cells = document.querySelectorAll<HTMLTableCellElement>("th, td");
    expect(cells[0]!.style.borderTopWidth).toBe("1.5pt");
    expect(cells[0]!.style.borderBottomWidth).toBe("1pt");
    expect(cells[1]!.style.borderBottomWidth).toBe("0.5pt");
    expect(cells[2]!.style.borderBottomWidth).toBe("1pt");
    expect(document.querySelector<HTMLTableCellElement>("tbody th")!.style.borderBottomWidth).toBe("1.5pt");
    expect(cells[5]!.style.borderBottomStyle).toBe("none");
  });

  it("releases Markdown render components if rendering fails", async () => {
    vi.spyOn(MarkdownRenderer, "render").mockRejectedValue(new Error("render failed"));
    const unload = vi.spyOn(Component.prototype, "unload");
    await expect(renderTableClipboard(new App(), parseEditableTables(source).tables[0]!, "", "theme"))
      .rejects.toThrow("render failed");
    expect(unload).toHaveBeenCalledOnce();
  });

  it("uses readable text when rich clipboard writes are unavailable", async () => {
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    vi.stubGlobal("ClipboardItem", undefined);
    try {
      await copyHtml("<table><tr><td>A</td><td>B</td></tr></table>", "A\tB");
      expect(writeText).toHaveBeenCalledWith("A\tB");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
