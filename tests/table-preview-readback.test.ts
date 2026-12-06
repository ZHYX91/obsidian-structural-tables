// @vitest-environment happy-dom
import { EditorState } from "@codemirror/state";
import { undo } from "@codemirror/commands";
import type { Command } from "obsidian";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { StructuralTablesPlugin } from "../src/app/plugin";
import { ConversionPreviewModal } from "../src/app/conversion-preview-modal";
import { DEFAULT_SETTINGS } from "../src/config/settings";
import { createTranslator } from "../src/config/i18n";
import { tableCommandEditor } from "./helpers/table-command-editor";
import { notices } from "./mocks/obsidian";

beforeAll(() => {
  HTMLElement.prototype.createEl = function<K extends keyof HTMLElementTagNameMap>(
    tag: K, options?: { cls?: string; text?: string },
  ): HTMLElementTagNameMap[K] {
    const element = this.ownerDocument.createElement(tag);
    if (options?.cls !== undefined) element.className = options.cls;
    if (options?.text !== undefined) element.textContent = options.text;
    this.appendChild(element);
    return element;
  };
  HTMLElement.prototype.empty = function(): void { this.replaceChildren(); };
});
afterEach(() => { vi.restoreAllMocks(); notices.length = 0; document.body.replaceChildren(); });

describe.each([
  { id: "format-current-structural-table", table: "| A|B|\n| --- || --- |\n| C|D|", notice: "notice.formatted" },
  { id: "convert-current-markdown-table-to-html", table: "| A | B |\n| --- || --- |\n| C | D |", notice: "notice.convertedHtmlTable" },
  { id: "convert-current-html-table-to-markdown", table: "<table><tr><td>A</td><td>B</td></tr><tr><td>C</td><td>D</td></tr></table>", notice: "notice.convertedMarkdownTable" },
] as const)("registered $id preview", ({ id, table, notice }) => {
  it.each(["accept", "reject", "rewrite", "reading"] as const)("confirms the actual source in the original editor: %s", (outcome) => {
    const source = `Before\n\n${table}\n\nAfter`;
    const f = tableCommandEditor(source, EditorState.transactionFilter.of((transaction) => {
      if (!transaction.docChanged || outcome === "accept" || outcome === "reading") return transaction;
      return outcome === "reject" ? [] : { changes: { from: 0, to: transaction.startState.doc.length, insert: "Concurrent content" } };
    }));
    try {
      const commands: Command[] = [];
      const plugin = Object.assign(Object.create(StructuralTablesPlugin.prototype) as StructuralTablesPlugin, {
        app: f.app, settings: { ...DEFAULT_SETTINGS, language: "en" }, localizedCommands: [],
        addCommand: (command: Command) => { commands.push(command); return command; },
      }) as unknown as { registerCommands: () => void };
      plugin.registerCommands();
      f.cm.dispatch({ selection: { anchor: source.indexOf(table) + 2 } });
      const opened = vi.spyOn(ConversionPreviewModal.prototype, "open");
      commands.find((candidate) => candidate.id === id)!.editorCallback!(f.editor, f.view);
      expect(opened).toHaveBeenCalledOnce();
      const modal = opened.mock.instances[0] as unknown as ConversionPreviewModal;
      const proposed = modal.contentEl.querySelector("pre")!.textContent!;
      const buttons = [...modal.contentEl.querySelectorAll("button")];
      const confirm = buttons[buttons.length - 1]!;
      expect(confirm.disabled).toBe(false);
      if (outcome === "reading") vi.spyOn(f.view, "getMode").mockReturnValue("preview");
      confirm.click();
      const t = createTranslator("en");
      if (outcome === "accept") {
        expect(f.source()).toBe(`Before\n\n${proposed}\n\nAfter`);
        expect(notices).toEqual([t(notice)]);
        expect(undo(f.cm)).toBe(true);
        expect(f.source()).toBe(source);
      } else {
        expect(f.source()).toBe(outcome === "rewrite" ? "Concurrent content" : source);
        expect(notices).toEqual([t(outcome === "reading" ? "notice.staleTable" : "notice.writeUnconfirmed")]);
        expect(f.writes()).toBe(outcome === "rewrite" ? 1 : 0);
      }
    } finally { f.destroy(); }
  });
});
