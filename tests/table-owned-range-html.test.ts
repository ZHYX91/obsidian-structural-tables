// @vitest-environment happy-dom
import { history, undoDepth } from "@codemirror/commands";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createTranslator } from "../src/config/i18n";
import { tableRangeHtml, type TableRangeClipboardPayloadV1 } from "../src/core/table-range-clipboard";
import { readTableRangeFromDataTransfer, readTableRangeFromNavigator } from "../src/editor/table-range-clipboard";
import { clickCurrentMenuItem, dispatchPointerDown, gridClipboardEvent, mountEditor } from "./helpers/live-preview-editor";
import { lastMenu, notices } from "./mocks/obsidian";

const payload: TableRangeClipboardPayloadV1 = {
  version: 1, rows: 1, columns: 2, owners: [["o0", "o1"]],
  rawByOwner: { o0: "Carrier A", o1: "Carrier B" },
};

const changes: ReadonlyArray<readonly [string, (html: string) => string]> = [
  ["surrounding paragraphs", (html) => `<p>Before copied paragraph.</p>${html}<p>After copied paragraph.</p>`],
  ["another image", (html) => `${html}<img alt="Extra image" src="extra.png">`],
  ["another table", (html) => `${html}<table><tr><td>Other selected table.</td></tr></table>`],
  ["edited cell text", (html) => html.replace(">Carrier A<", ">Edited on another page.<")],
  ["edited cell span", (html) => html.replace("<th>", '<th colspan="2">')],
  ["a nonbreaking-space sibling", (html) => `${html}\u00a0`],
  ["replacing a cell space with NBSP", (html) => html.replace(">Carrier A<", ">Carrier\u00a0A<")],
  ["a new cell image", (html) => html.replace(">Carrier A<", '>Carrier A<img src="extra.png"><')],
  ["a new line break", (html) => html.replace(">Carrier A<", ">Carrier<br> A<")],
  ["new hidden content", (html) => html.replace(">Carrier A<", '>Carrier A<span hidden>Secret</span><')],
  ["changed text case", (html) => html.replace("<th>", '<th style="text-transform:uppercase">')],
];

function transferFor(html: string): DataTransfer {
  const transfer = new DataTransfer();
  transfer.setData("text/html", html);
  transfer.setData("text/plain", "Complete plain alternative; do not silently discard it.");
  return transfer;
}

function clipboardFor(html: string): Clipboard {
  return { read: async () => [{ types: ["text/html", "text/plain"],
    getType: async (type: string) => new Blob([transferFor(html).getData(type)], { type }) }] } as unknown as Clipboard;
}

afterEach(() => {
  Object.defineProperty(window.navigator, "clipboard", { configurable: true, value: undefined });
});

describe("HTML-only range recovery", () => {
  it.each(changes)("refuses %s instead of treating the retained marker as proof of unchanged content", async (_label, change) => {
    const html = change(tableRangeHtml(payload));
    expect(readTableRangeFromDataTransfer(transferFor(html), document)).toEqual({ kind: "invalid" });
    expect(await readTableRangeFromNavigator(clipboardFor(html), document)).toEqual({ kind: "failed" });
  });

  it.each(["plain", "wrappers", "decorated spans", "browser whitespace"])("recovers exact escaped raw owners and merged geometry through %s", async (form) => {
    const original: TableRangeClipboardPayloadV1 = {
      version: 1, rows: 2, columns: 3, owners: [["o0", "o0", "o1"], ["o0", "o0", "o2"]],
      rawByOwner: { o0: '**中文😀 & "quoted" <br>**', o1: "  repeated  spaces\u00a0and\tTAB\r\nline  ", o2: String.raw`[[N\|Alias]] &quot; <tag>` },
    };
    let html = tableRangeHtml(original);
    if (form === "wrappers") html = ` \n<div><span><!--StartFragment-->${html}<!--EndFragment--></span></div>\n `;
    if (form === "decorated spans") html = html.replace(/(<t[dh][^>]*>)([^<]*)(<\/t[dh]>)/gu,
      '$1<span style="color: red; font-weight: 400">$2</span>$3');
    if (form === "browser whitespace") {
      const copied = new DOMParser().parseFromString(html, "text/html");
      for (const cell of copied.querySelectorAll("th, td")) {
        cell.textContent = (cell.textContent ?? "").replace(/[\t\n\f\r ]+/gu, " ").replace(/^ | $/gu, "");
      }
      html = copied.body.innerHTML;
    }
    expect(readTableRangeFromDataTransfer(transferFor(html), document)).toEqual({ kind: "payload", payload: original });
    expect(await readTableRangeFromNavigator(clipboardFor(html), document)).toEqual({ kind: "payload", payload: original });
  });
});

describe.each(["grid", "cell"] as const)("%s public paste entry", (surface) => {
  it.each(["native", "menu"] as const)("preserves source, selection and undo on %s paste of mixed or edited owned HTML", async (route) => {
    for (const [, change] of changes.slice(0, 5)) {
      const source = "Before stays.\n\n| H | V |\n| --- || --- |\n| Keep | Stay |\n\nAfter stays.";
      const { parent, view } = mountEditor(source, { anchor: 0 }, [history()]);
      try {
        const cell = parent.querySelector<HTMLElement>("[data-structural-row='1'][data-structural-column='0']")!;
        if (surface === "grid") dispatchPointerDown(cell, "mouse");
        else cell.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
        const draft = cell.querySelector<HTMLTextAreaElement>("textarea");
        if (draft !== null) draft.setSelectionRange(1, 3);
        const selection = view.state.selection.toJSON();
        const selectedCells = [...parent.querySelectorAll("[aria-selected='true']")];
        const html = change(tableRangeHtml(payload));
        const target = draft ?? cell;
        if (route === "native") {
          const event = gridClipboardEvent("paste", transferFor(html));
          target.dispatchEvent(event);
          expect(event.defaultPrevented).toBe(true);
        } else {
          Object.defineProperty(window.navigator, "clipboard", { configurable: true, value: clipboardFor(html) });
          target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
          if (surface === "grid") clickCurrentMenuItem("Paste into selected cells", true);
          else lastMenu!.items.find((item) => item.title === "Paste")!.callback!();
        }
        await vi.waitFor(() => expect(notices[notices.length - 1]).toBe(createTranslator("en")("notice.rangeClipboardUnsupported")));
        expect(view.state.doc.toString()).toBe(source);
        expect(view.state.selection.toJSON()).toEqual(selection);
        expect(undoDepth(view.state)).toBe(0);
        if (draft === null) expect([...parent.querySelectorAll("[aria-selected='true']")]).toEqual(selectedCells);
        else {
          expect(draft.isConnected).toBe(true);
          expect(draft.value).toBe("Keep");
          expect([draft.selectionStart, draft.selectionEnd]).toEqual([1, 3]);
        }
      } finally { view.destroy(); notices.length = 0; }
    }
  });
});
