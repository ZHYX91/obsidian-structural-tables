// @vitest-environment happy-dom
import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  readTableRangeFromDataTransfer,
  readTableRangeFromNavigator,
  tableRangeClipboardRepresentations,
  writeTableRangeToDataTransfer,
  writeTableRangeToNavigator,
} from "../src/editor/table-range-clipboard";
import {
  TABLE_RANGE_CLIPBOARD_MIME,
  TABLE_RANGE_CLIPBOARD_WEB_MIME,
  TABLE_RANGE_HTML_ATTRIBUTE,
  type TableRangeClipboardPayloadV1,
} from "../src/core/table-range-clipboard";

const payload: TableRangeClipboardPayloadV1 = {
  version: 1,
  rows: 2,
  columns: 2,
  owners: [["o0", "o1"], ["o2", "o3"]],
  rawByOwner: { o0: "**A**", o1: String.raw`[[N\|A]]`, o2: "", o3: "`x`" },
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("verified text-only range clipboard", () => {
  function textClipboard(initial = ""): Clipboard {
    let text = initial;
    return {
      // This models a host whose rich write resolves without copying a range.
      write: vi.fn(async () => {}),
      read: vi.fn(async () => []),
      writeText: vi.fn(async (value: string) => { text = value; }),
      readText: vi.fn(async () => text),
    } as unknown as Clipboard;
  }

  it.each([payload, {
    version: 1, rows: 2, columns: 2,
    owners: [["o0", "o1"], ["o0", "o2"]],
    rawByOwner: { o0: "North", o1: "10", o2: "20" },
  }, {
    version: 1, rows: 1, columns: 1, owners: [["o0"]], rawByOwner: { o0: "" },
  }] satisfies TableRangeClipboardPayloadV1[])("round-trips an owned range through verified real text without the rich bridge: %j", async (range) => {
    const clipboard = textClipboard();
    expect(await writeTableRangeToNavigator(clipboard, range, window, "verified-text")).toBe(true);
    expect(clipboard.writeText).toHaveBeenCalledWith(tableRangeClipboardRepresentations(range).plain);
    expect(clipboard.write).not.toHaveBeenCalled();
    expect(await readTableRangeFromNavigator(clipboard, document, "verified-text"))
      .toEqual({ kind: "payload", payload: range });
    expect(clipboard.read).not.toHaveBeenCalled();
  });

  it.each(["ignored-write", "write-rejected", "read-rejected"] as const)("refuses %s without retaining a usable range", async (failure) => {
    const clipboard = textClipboard("previous clipboard");
    if (failure === "ignored-write") vi.mocked(clipboard.writeText).mockResolvedValue(undefined);
    if (failure === "write-rejected") vi.mocked(clipboard.writeText).mockRejectedValue(new Error("Denied"));
    if (failure === "read-rejected") vi.mocked(clipboard.readText).mockRejectedValue(new Error("Denied"));
    expect(await writeTableRangeToNavigator(clipboard, payload, window, "verified-text")).toBe(false);
    expect(await readTableRangeFromNavigator(clipboard, document, "verified-text")).toEqual({ kind: "failed" });
    expect(clipboard.write).not.toHaveBeenCalled();
  });

  it.each(["readText", "writeText"] as const)("requires %s before copying or cutting", async (missing) => {
    const clipboard = textClipboard();
    Object.defineProperty(clipboard, missing, { value: undefined });
    expect(await writeTableRangeToNavigator(clipboard, payload, window, "verified-text")).toBe(false);
    expect(clipboard.write).not.toHaveBeenCalled();
  });

  it("never infers topology from unowned or changed system text", async () => {
    const plain = tableRangeClipboardRepresentations(payload).plain;
    const clipboard = textClipboard(plain);
    expect(await readTableRangeFromNavigator(clipboard, document, "verified-text")).toEqual({ kind: "failed" });
    expect(await writeTableRangeToNavigator(clipboard, payload, window, "verified-text")).toBe(true);
    await clipboard.writeText("external text");
    expect(await readTableRangeFromNavigator(clipboard, document, "verified-text")).toEqual({ kind: "failed" });
    await clipboard.writeText(plain);
    expect(await readTableRangeFromNavigator(clipboard, document, "verified-text")).toEqual({ kind: "failed" });
  });

  it("keeps topology scoped to its clipboard and returns independent payload snapshots", async () => {
    const clipboard = textClipboard();
    expect(await writeTableRangeToNavigator(clipboard, payload, window, "verified-text")).toBe(true);
    const result = await readTableRangeFromNavigator(clipboard, document, "verified-text");
    expect(result.kind).toBe("payload");
    if (result.kind === "payload") result.payload.rawByOwner.o0 = "Mutated consumer";
    expect(await readTableRangeFromNavigator(clipboard, document, "verified-text"))
      .toEqual({ kind: "payload", payload });
    expect(await readTableRangeFromNavigator(textClipboard(tableRangeClipboardRepresentations(payload).plain), document, "verified-text"))
      .toEqual({ kind: "failed" });
  });

  it("does not let a late copy restore ownership after a newer copy", async () => {
    const clipboard = textClipboard();
    let resolveOld: ((text: string) => void) | undefined;
    vi.mocked(clipboard.readText).mockImplementationOnce(() => new Promise<string>((resolve) => { resolveOld = resolve; }));
    const old = writeTableRangeToNavigator(clipboard, payload, window, "verified-text");
    await vi.waitFor(() => expect(resolveOld).toBeDefined());
    const newer = { ...payload, rawByOwner: { ...payload.rawByOwner, o0: "New" } };
    expect(await writeTableRangeToNavigator(clipboard, newer, window, "verified-text")).toBe(true);
    resolveOld!(tableRangeClipboardRepresentations(payload).plain);
    expect(await old).toBe(false);
    expect(await readTableRangeFromNavigator(clipboard, document, "verified-text"))
      .toEqual({ kind: "payload", payload: newer });
  });

  it("refuses a pending paste when a new copy replaces the owned range", async () => {
    const clipboard = textClipboard();
    expect(await writeTableRangeToNavigator(clipboard, payload, window, "verified-text")).toBe(true);
    let resolveOld: ((text: string) => void) | undefined;
    vi.mocked(clipboard.readText).mockImplementationOnce(() => new Promise<string>((resolve) => { resolveOld = resolve; }));
    const pending = readTableRangeFromNavigator(clipboard, document, "verified-text");
    const newer = { ...payload, rawByOwner: { ...payload.rawByOwner, o0: "New" } };
    expect(await writeTableRangeToNavigator(clipboard, newer, window, "verified-text")).toBe(true);
    resolveOld!(tableRangeClipboardRepresentations(payload).plain);
    expect(await pending).toEqual({ kind: "failed" });
  });
});

function htmlOnlyClipboard(html: string): Clipboard {
  return {
    read: vi.fn(async () => [{ types: ["text/html"], getType: vi.fn(async () => new Blob([html], { type: "text/html" })) }]),
  } as unknown as Clipboard;
}

function carrierHtml(source: string, tag: "table" | "div" = "table"): string {
  const element = document.createElement(tag);
  element.setAttribute(TABLE_RANGE_HTML_ATTRIBUTE, source);
  return element.outerHTML;
}

describe("owned range clipboard bridge", () => {
  it("writes structured, plain, and HTML payloads synchronously to DataTransfer", () => {
    const transfer = new DataTransfer();
    expect(writeTableRangeToDataTransfer(transfer, payload)).toBe(true);
    expect(readTableRangeFromDataTransfer(transfer, document)).toEqual({ kind: "payload", payload });
    const represented = tableRangeClipboardRepresentations(payload);
    expect(transfer.getData(TABLE_RANGE_CLIPBOARD_MIME)).toBe(represented.structured);
    expect(transfer.getData("text/plain")).toBe(represented.plain);
    expect(transfer.getData("text/html")).toBe(represented.html);
  });

  it("does not reinterpret missing or malformed structured data", () => {
    const transfer = new DataTransfer();
    transfer.setData("text/plain", "| A |\n| --- |");
    expect(readTableRangeFromDataTransfer(transfer, document)).toEqual({ kind: "none" });
    transfer.setData(TABLE_RANGE_CLIPBOARD_MIME, "{bad");
    expect(readTableRangeFromDataTransfer(transfer, document)).toEqual({ kind: "invalid" });
  });

  it("uses navigator.write only when structured ClipboardItem support exists", async () => {
    const writes: ClipboardItem[][] = [];
    class MockClipboardItem {
      readonly types: string[];
      constructor(readonly data: Record<string, Blob>) { this.types = Object.keys(data); }
      async getType(type: string): Promise<Blob> { return this.data[type]!; }
    }
    vi.stubGlobal("ClipboardItem", MockClipboardItem);
    const clipboard = {
      write: vi.fn(async (items: ClipboardItem[]) => { writes.push(items); }),
    } as unknown as Clipboard;

    expect(await writeTableRangeToNavigator(clipboard, payload)).toBe(true);
    expect(writes).toHaveLength(1);
    expect((writes[0]![0] as unknown as MockClipboardItem).types).toEqual(expect.arrayContaining([
      TABLE_RANGE_CLIPBOARD_WEB_MIME, "text/plain", "text/html",
    ]));
  });

  it.each(["main", "popout"] as const)("uses the explicit %s window's ClipboardItem and Blob constructors", async (target) => {
    const main = new JSDOM(undefined, { runScripts: "outside-only" });
    const popout = new JSDOM(undefined, { runScripts: "outside-only" });
    const owner = target === "main" ? main.window : popout.window;
    const other = target === "main" ? popout.window : main.window;
    const wrongConstructor = vi.fn(() => { throw new Error("Wrong clipboard realm"); });
    class OwnerClipboardItem {
      readonly types: string[];
      constructor(readonly data: Record<string, Blob>) { this.types = Object.keys(data); }
    }
    Object.defineProperty(owner, "ClipboardItem", { configurable: true, value: OwnerClipboardItem });
    Object.defineProperty(other, "ClipboardItem", { configurable: true, value: wrongConstructor });
    vi.stubGlobal("ClipboardItem", wrongConstructor);
    const writes: ClipboardItem[][] = [];
    const clipboard = {
      write: vi.fn(async (items: ClipboardItem[]) => { writes.push(items); }),
    } as unknown as Clipboard;
    try {
      expect(owner.Array).not.toBe(other.Array);
      expect(owner.Blob).not.toBe(other.Blob);
      expect(await writeTableRangeToNavigator(clipboard, payload, owner as unknown as Window)).toBe(true);
      expect(writes).toHaveLength(1);
      const item = writes[0]![0] as unknown as OwnerClipboardItem;
      expect(item).toBeInstanceOf(OwnerClipboardItem);
      expect(item.types).toEqual([TABLE_RANGE_CLIPBOARD_WEB_MIME, "text/plain", "text/html"]);
      for (const blob of Object.values(item.data)) {
        expect(blob).toBeInstanceOf(owner.Blob);
        expect(blob).not.toBeInstanceOf(other.Blob);
        expect(blob).not.toBeInstanceOf(window.Blob);
      }
      expect(item.data[TABLE_RANGE_CLIPBOARD_WEB_MIME]!.type).toBe(TABLE_RANGE_CLIPBOARD_MIME);
      expect(wrongConstructor).not.toHaveBeenCalled();
    } finally {
      main.window.close();
      popout.window.close();
    }
  });

  it.each(["ClipboardItem", "Blob"] as const)("refuses a window missing %s instead of falling back to global constructors", async (missing) => {
    const realm = new JSDOM(undefined, { runScripts: "outside-only" });
    const globalConstructor = vi.fn();
    vi.stubGlobal("ClipboardItem", globalConstructor);
    Object.defineProperty(realm.window, "ClipboardItem", { configurable: true, value: globalConstructor });
    Object.defineProperty(realm.window, missing, { configurable: true, value: undefined });
    const write = vi.fn();
    try {
      expect(await writeTableRangeToNavigator(
        { write } as unknown as Clipboard, payload, realm.window as unknown as Window,
      )).toBe(false);
      expect(write).not.toHaveBeenCalled();
      expect(globalConstructor).not.toHaveBeenCalled();
    } finally { realm.window.close(); }
  });

  it("refuses a null owner window without using global constructors", async () => {
    const constructor = vi.fn();
    vi.stubGlobal("ClipboardItem", constructor);
    const write = vi.fn();
    expect(await writeTableRangeToNavigator({ write } as unknown as Clipboard, payload, null)).toBe(false);
    expect(write).not.toHaveBeenCalled();
    expect(constructor).not.toHaveBeenCalled();
  });

  it("keeps navigator read and write capability detection independent", async () => {
    vi.stubGlobal("ClipboardItem", undefined);
    expect(await writeTableRangeToNavigator({ write: vi.fn() } as unknown as Clipboard, payload)).toBe(false);
    expect(await readTableRangeFromNavigator({ write: vi.fn() } as unknown as Clipboard, document))
      .toEqual({ kind: "unsupported" });
  });

  it("reads only a valid structured navigator payload", async () => {
    const blob = new Blob([JSON.stringify(payload)], { type: TABLE_RANGE_CLIPBOARD_MIME });
    const clipboard = {
      read: vi.fn(async () => [{
        types: [TABLE_RANGE_CLIPBOARD_WEB_MIME],
        getType: vi.fn(async () => blob),
      }]),
    } as unknown as Clipboard;
    expect(await readTableRangeFromNavigator(clipboard, document)).toEqual({ kind: "payload", payload });

    const plainOnly = {
      read: vi.fn(async () => [{ types: ["text/plain"], getType: vi.fn() }]),
    } as unknown as Clipboard;
    expect(await readTableRangeFromNavigator(plainOnly, document)).toEqual({ kind: "failed" });
  });

  it("recovers an Async Copy HTML carrier in the event reader when custom formats are lost", async () => {
    const writes: ClipboardItem[][] = [];
    class MockClipboardItem {
      constructor(readonly data: Record<string, Blob>) {}
    }
    vi.stubGlobal("ClipboardItem", MockClipboardItem);
    const clipboard = {
      write: vi.fn(async (items: ClipboardItem[]) => { writes.push(items); }),
    } as unknown as Clipboard;
    expect(await writeTableRangeToNavigator(clipboard, payload)).toBe(true);
    const html = await (writes[0]![0] as unknown as MockClipboardItem).data["text/html"]!.text();
    const transfer = new DataTransfer();
    transfer.setData("text/html", html);
    transfer.setData("text/plain", tableRangeClipboardRepresentations(payload).plain);
    expect(transfer.types).not.toContain(TABLE_RANGE_CLIPBOARD_MIME);
    expect(transfer.types).not.toContain(TABLE_RANGE_CLIPBOARD_WEB_MIME);
    expect(readTableRangeFromDataTransfer(transfer, document)).toEqual({ kind: "payload", payload });
  });

  it("recovers an event Copy HTML carrier in the Async reader when custom formats are lost", async () => {
    const transfer = new DataTransfer();
    expect(writeTableRangeToDataTransfer(transfer, payload)).toBe(true);
    const clipboard = htmlOnlyClipboard(transfer.getData("text/html"));
    expect(await readTableRangeFromNavigator(clipboard, document)).toEqual({ kind: "payload", payload });
  });

  it("preserves entity-like text, quotes, Unicode and raw Markdown through the owned HTML carrier", async () => {
    const rawPayload: TableRangeClipboardPayloadV1 = {
      ...payload,
      rawByOwner: {
        o0: '**中文😀 & "quote" <tag>**',
        o1: String.raw`[[Target\|Alias]]`,
        o2: "`a\\|b`<br>$x$\r\n",
        o3: '&quot; " \\ <script>alert(1)</script>',
      },
    };
    const html = tableRangeClipboardRepresentations(rawPayload).html;
    const transfer = new DataTransfer();
    transfer.setData("text/html", `<!--StartFragment-->${html}<!--EndFragment-->`);
    expect(readTableRangeFromDataTransfer(transfer, document)).toEqual({ kind: "payload", payload: rawPayload });
    expect(await readTableRangeFromNavigator(htmlOnlyClipboard(transfer.getData("text/html")), document))
      .toEqual({ kind: "payload", payload: rawPayload });
  });

  it.each([
    ["ordinary table", (): string => "<table><tr><td>A</td></tr></table>", "none"],
    ["literal marker text", (): string => `<span>${TABLE_RANGE_HTML_ATTRIBUTE}</span>`, "none"],
    ["marker in a comment", (): string => `<!--${TABLE_RANGE_HTML_ATTRIBUTE}--><span>A</span>`, "none"],
    ["marker in an ordinary attribute value", (): string => `<span title="${TABLE_RANGE_HTML_ATTRIBUTE}">A</span>`, "none"],
    ["non-table marker", (): string => carrierHtml(JSON.stringify(payload), "div"), "invalid"],
    ["document body marker", (): string => `<body ${TABLE_RANGE_HTML_ATTRIBUTE}="bad">Fallback</body>`, "invalid"],
    ["document html marker", (): string => `<html ${TABLE_RANGE_HTML_ATTRIBUTE}="bad"><body>Fallback</body></html>`, "invalid"],
    ["marker in a document attribute value", (): string => `<body title="${TABLE_RANGE_HTML_ATTRIBUTE}">Fallback</body>`, "none"],
    ["a valid table with a second non-table claimant", (): string => tableRangeClipboardRepresentations(payload).html
      + carrierHtml("unreadable", "div"), "invalid"],
    ["multiple carriers", (): string => tableRangeClipboardRepresentations(payload).html.repeat(2), "invalid"],
    ["empty carrier", (): string => carrierHtml(""), "invalid"],
    ["malformed JSON", (): string => carrierHtml("{bad"), "invalid"],
    ["wrong version", (): string => carrierHtml(JSON.stringify({ ...payload, version: 2 })), "invalid"],
    ["missing owner", (): string => carrierHtml(JSON.stringify({ ...payload, rawByOwner: { o0: "A" } })), "invalid"],
  ] as const)("rejects %s HTML instead of inferring a range", async (_label, htmlSource, kind) => {
    const html = htmlSource();
    const transfer = new DataTransfer();
    transfer.setData("text/html", html);
    transfer.setData("text/plain", tableRangeClipboardRepresentations(payload).plain);
    expect(readTableRangeFromDataTransfer(transfer, document)).toEqual({ kind });
    expect(await readTableRangeFromNavigator(htmlOnlyClipboard(html), document)).toEqual({ kind: "failed" });
  });

  it.each([TABLE_RANGE_CLIPBOARD_MIME, TABLE_RANGE_CLIPBOARD_WEB_MIME])("does not mask empty or malformed event %s with valid owned HTML", (type) => {
    for (const source of ["", "{bad"]) {
      const transfer = new DataTransfer();
      transfer.setData(type, source);
      transfer.setData("text/html", tableRangeClipboardRepresentations(payload).html);
      expect(transfer.types).toContain(type);
      expect(readTableRangeFromDataTransfer(transfer, document)).toEqual({ kind: "invalid" });
    }
  });

  it.each([TABLE_RANGE_CLIPBOARD_MIME, TABLE_RANGE_CLIPBOARD_WEB_MIME])("does not mask empty or malformed Async %s with valid owned HTML", async (type) => {
    for (const source of ["", "{bad"]) {
      const getType = vi.fn(async (requested: string) => new Blob([
        requested === type ? source : tableRangeClipboardRepresentations(payload).html,
      ], { type: requested }));
      const clipboard = { read: vi.fn(async () => [{ types: [type, "text/html"], getType }]) } as unknown as Clipboard;
      expect(await readTableRangeFromNavigator(clipboard, document)).toEqual({ kind: "failed" });
      expect(getType).toHaveBeenCalledTimes(1);
      expect(getType).toHaveBeenCalledWith(type);
    }
  });

  it("keeps custom read errors as failures instead of reading an HTML alternate", async () => {
    const transfer = new DataTransfer();
    transfer.setData("text/html", tableRangeClipboardRepresentations(payload).html);
    const getData = vi.spyOn(transfer, "getData").mockImplementation((type) => {
      if (type !== "text/html") throw new Error("Clipboard read denied");
      return tableRangeClipboardRepresentations(payload).html;
    });
    expect(readTableRangeFromDataTransfer(transfer, document)).toEqual({ kind: "invalid" });
    expect(getData).not.toHaveBeenCalledWith("text/html");
    const getType = vi.fn(async () => { throw new Error("Clipboard read denied"); });
    const clipboard = { read: vi.fn(async () => [{ types: [TABLE_RANGE_CLIPBOARD_WEB_MIME, "text/html"], getType }]) } as unknown as Clipboard;
    expect(await readTableRangeFromNavigator(clipboard, document)).toEqual({ kind: "failed" });
    expect(getType).toHaveBeenCalledTimes(1);
    expect(getType).toHaveBeenCalledWith(TABLE_RANGE_CLIPBOARD_WEB_MIME);
  });

  it("does not let an earlier valid HTML item mask a later malformed custom payload", async () => {
    const getHtml = vi.fn(async () => new Blob([tableRangeClipboardRepresentations(payload).html]));
    const getCustom = vi.fn(async () => new Blob(["{bad"]));
    const clipboard = {
      read: vi.fn(async () => [
        { types: ["text/html"], getType: getHtml },
        { types: [TABLE_RANGE_CLIPBOARD_WEB_MIME], getType: getCustom },
      ]),
    } as unknown as Clipboard;
    expect(await readTableRangeFromNavigator(clipboard, document)).toEqual({ kind: "failed" });
    expect(getCustom).toHaveBeenCalledTimes(1);
    expect(getHtml).not.toHaveBeenCalled();
  });

  it.each(["agree", "conflict", "malformed"] as const)("keeps native paste and menu paste consistent when custom aliases %s", async (kind) => {
    const raw = JSON.stringify(payload);
    const other = kind === "agree" ? JSON.stringify({ ...payload, rawByOwner: Object.fromEntries(Object.entries(payload.rawByOwner).reverse()) })
      : kind === "malformed" ? "{}" : JSON.stringify({ ...payload, rawByOwner: { ...payload.rawByOwner, o0: "other" } });
    const transfer = new DataTransfer();
    transfer.setData(TABLE_RANGE_CLIPBOARD_MIME, raw);
    transfer.setData(TABLE_RANGE_CLIPBOARD_WEB_MIME, other);
    const clipboard = { read: async () => [{ types: [...transfer.types], getType: async (type: string) => new Blob([transfer.getData(type)]) }] } as unknown as Clipboard;
    expect(readTableRangeFromDataTransfer(transfer, document)).toEqual(kind === "agree" ? { kind: "payload", payload } : { kind: "invalid" });
    expect(await readTableRangeFromNavigator(clipboard, document)).toEqual(kind === "agree" ? { kind: "payload", payload } : { kind: "failed" });
  });

  it("refuses a separate owned HTML range alongside an otherwise valid custom item", async () => {
    const custom = { types: [TABLE_RANGE_CLIPBOARD_WEB_MIME], getType: async () => new Blob([JSON.stringify(payload)]) };
    const makeClipboard = (source: string) => ({ read: async () => [
      { types: ["text/html"], getType: async () => new Blob([source]) }, custom,
    ] }) as unknown as Clipboard;
    const alternate = { ...payload, rawByOwner: { ...payload.rawByOwner, o0: "other" } };
    expect(await readTableRangeFromNavigator(makeClipboard(tableRangeClipboardRepresentations(alternate).html), document)).toEqual({ kind: "failed" });
    expect(await readTableRangeFromNavigator(makeClipboard("<p>Unrelated format</p>"), document)).toEqual({ kind: "payload", payload });
  });

  it("refuses competing custom clipboard items instead of pasting whichever item was read first", async () => {
    const custom = (value: string) => ({ types: [TABLE_RANGE_CLIPBOARD_WEB_MIME],
      getType: vi.fn(async () => new Blob([value])) });
    const items = [custom(JSON.stringify(payload)), custom("{bad")];
    const clipboard = { read: vi.fn(async () => items) } as unknown as Clipboard;
    expect(await readTableRangeFromNavigator(clipboard, document)).toEqual({ kind: "failed" });
    expect(items[0]!.getType).not.toHaveBeenCalled();
  });

  it("rejects multiple Async HTML representations instead of selecting an arbitrary carrier", async () => {
    const html = tableRangeClipboardRepresentations(payload).html;
    const clipboard = {
      read: vi.fn(async () => [1, 2].map(() => ({ types: ["text/html"], getType: vi.fn(async () => new Blob([html])) }))),
    } as unknown as Clipboard;
    expect(await readTableRangeFromNavigator(clipboard, document)).toEqual({ kind: "failed" });
  });

  it("extracts both HTML-only transports with the supplied document instead of the global realm", async () => {
    const realm = new JSDOM(undefined, { runScripts: "outside-only" });
    const html = tableRangeClipboardRepresentations(payload).html;
    const transfer = new DataTransfer();
    transfer.setData("text/html", html);
    const parse = vi.spyOn(realm.window.DOMParser.prototype, "parseFromString");
    expect(realm.window.DOMParser).not.toBe(window.DOMParser);
    vi.stubGlobal("document", undefined);
    try {
      const ownerDocument = realm.window.document;
      expect(readTableRangeFromDataTransfer(transfer, ownerDocument)).toEqual({ kind: "payload", payload });
      expect(await readTableRangeFromNavigator(htmlOnlyClipboard(html), ownerDocument))
        .toEqual({ kind: "payload", payload });
      expect(parse).toHaveBeenCalledTimes(2);
      expect(parse).toHaveBeenCalledWith(html, "text/html");
      expect(ownerDocument.body.childElementCount).toBe(0);
    } finally { realm.window.close(); }
  });
});
