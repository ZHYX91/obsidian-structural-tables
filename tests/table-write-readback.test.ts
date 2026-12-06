// @vitest-environment happy-dom
import { EditorState } from "@codemirror/state";
import { history, undo, undoDepth } from "@codemirror/commands";
import { describe, expect, it, vi } from "vitest";
import { recoveredCellDrafts } from "../src/editor/cell-draft-recovery";
import { mountEditor } from "./helpers/live-preview-editor";
import { tableCommandEditor } from "./helpers/table-command-editor";
import { parseEditableTables } from "../src/core/parser";
import { transposeTable } from "../src/core/operations";
import { captureEditorTableCommandTarget } from "../src/editor/table-command-target";

const source = "Before\n\n| H | V |\n| --- || --- |\n| A | B |\n\nAfter";

describe("Cell writes confirmed by the host editor", () => {
  it.each(["reject", "rewrite"] as const)("retains a draft when a real transaction filter performs %s", (behavior) => {
    let filtering = true;
    const { app, parent, view } = mountEditor(source, { anchor: 0 }, [history(),
      EditorState.transactionFilter.of((transaction) => {
        if (!transaction.docChanged || !filtering) return transaction;
        return behavior === "reject" ? [] : { changes: { from: 0, to: transaction.startState.doc.length, insert: "Concurrent content" } };
      }),
    ]);
    try {
      parent.querySelector<HTMLElement>("[data-structural-row='1'][data-structural-column='1']")!
        .dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
      const editor = parent.querySelector<HTMLTextAreaElement>("textarea.structural-tables-cell-editor")!;
      expect(editor).not.toBeNull();
      editor.value = "Unsaved draft";
      editor.dispatchEvent(new Event("input", { bubbles: true }));
      editor.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
      expect(view.state.doc.toString()).toBe(behavior === "reject" ? source : "Concurrent content");
      if (behavior === "reject") {
        expect(editor.isConnected).toBe(true);
        expect(editor.value).toBe("Unsaved draft");
        expect(undoDepth(view.state)).toBe(0);
        filtering = false;
        editor.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
        expect(view.state.doc.toString()).toBe("Before\n\n| H    | V             |\n| --- || ---           |\n| A    | Unsaved draft |\n|      |               |\n\nAfter");
        expect(undoDepth(view.state)).toBe(1);
        expect(undo(view)).toBe(true);
        expect(view.state.doc.toString()).toBe(source);
      } else {
        expect(recoveredCellDrafts(app).some((draft) => draft.text === "Unsaved draft")).toBe(true);
      }
    } finally { view.destroy(); }
  });

  it.each(["throw-before", "throw-after", "close-after"] as const)("keeps the actual source and recoverable draft after %s", (failure) => {
    const { app, parent, view } = mountEditor(source, { anchor: 0 }, [history()]);
    try {
      parent.querySelector<HTMLElement>("[data-structural-row='1'][data-structural-column='1']")!
        .dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
      const editor = parent.querySelector<HTMLTextAreaElement>("textarea.structural-tables-cell-editor")!;
      editor.value = "Unsaved draft";
      editor.dispatchEvent(new Event("input", { bubbles: true }));
      const dispatch = view.dispatch.bind(view);
      let intercepted = false;
      vi.spyOn(view, "dispatch").mockImplementation((...transactions) => {
        if (intercepted) { dispatch(...transactions); return; }
        intercepted = true;
        if (failure === "throw-before") throw new Error("Host rejected dispatch");
        dispatch(...transactions);
        if (failure === "throw-after") throw new Error("Host failed after applying dispatch");
        view.destroy();
      });
      editor.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
      if (failure === "throw-before") {
        expect(view.state.doc.toString()).toBe(source);
        expect(editor.isConnected).toBe(true);
        expect(editor.value).toBe("Unsaved draft");
        expect(undoDepth(view.state)).toBe(0);
      } else {
        expect(view.state.doc.toString()).toBe("Before\n\n| H    | V             |\n| --- || ---           |\n| A    | Unsaved draft |\n|      |               |\n\nAfter");
        expect(undoDepth(view.state)).toBe(1);
        expect(recoveredCellDrafts(app).some((draft) => draft.text === "Unsaved draft")).toBe(true);
      }
    } finally { view.destroy(); }
  });

  it("does not add a recovery copy after an exact accepted commit", () => {
    const { app, parent, view } = mountEditor(source, { anchor: 0 }, [history()]);
    try {
      parent.querySelector<HTMLElement>("[data-structural-row='1'][data-structural-column='1']")!
        .dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
      const editor = parent.querySelector<HTMLTextAreaElement>("textarea.structural-tables-cell-editor")!;
      editor.value = "Accepted draft";
      editor.dispatchEvent(new Event("input", { bubbles: true }));
      editor.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
      expect(view.state.doc.toString()).toBe("Before\n\n| H    | V              |\n| --- || ---            |\n| A    | Accepted draft |\n|      |                |\n\nAfter");
      expect(undoDepth(view.state)).toBe(1);
      expect(recoveredCellDrafts(app)).toEqual([]);
      expect(undo(view)).toBe(true);
      expect(view.state.doc.toString()).toBe(source);
    } finally { view.destroy(); }
  });
});

describe("captured table menu write confirmation", () => {
  it.each(["accept", "reject", "rewrite"] as const)("confirms the exact target outcome: %s", (outcome) => {
    const f = tableCommandEditor(source, EditorState.transactionFilter.of((transaction) => {
      if (!transaction.docChanged || outcome === "accept") return transaction;
      return outcome === "reject" ? [] : { changes: { from: 0, to: transaction.startState.doc.length, insert: "Concurrent content" } };
    }));
    try {
      const table = parseEditableTables(source).tables[0]!;
      const target = captureEditorTableCommandTarget(f.app, f.editor, table, f.view)!;
      expect(target).not.toBeNull();
      if (outcome === "accept") {
        const result = target.apply((_source, current) => transposeTable(current));
        expect(result?.changed).toBe(true);
        expect(f.source()).toBe(`Before\n\n${result!.source}\n\nAfter`);
        expect(undo(f.cm)).toBe(true);
        expect(f.source()).toBe(source);
      } else {
        expect(() => target.apply((_source, current) => transposeTable(current))).toThrow("Could not confirm the editor write");
        expect(f.source()).toBe(outcome === "reject" ? source : "Concurrent content");
      }
    } finally { f.destroy(); }
  });
});
