import type { MarkdownView, App, Editor } from "obsidian";

import type { StructuralTable } from "../core/model";
import type { OperationResult } from "../core/operations";
import { reparseUnchangedTable, TableDocumentSnapshot } from "../core/table-snapshot";
import { validateTableOperationInDocument } from "../core/table-operation-document";
import { attachedEditorContext } from "./editor-view-context";
import { tableWriteHistory } from "./table-history";

export interface EditorTableCommandTarget {
  ownerDocument: Document;
  draftRoot: ParentNode;
  sourcePath: string;
  isCurrent: () => boolean;
  apply: (operation: (source: string, table: StructuralTable) => OperationResult | null) => OperationResult | null;
}

/** Capture the attached editor/file/model, never a cursor or a table's DOM ordinal. */
export function captureEditorTableCommandTarget(app: App, editor: Editor, table: StructuralTable,
  viewHint?: MarkdownView, isActive: () => boolean = () => true): EditorTableCommandTarget | null {
  const context = attachedEditorContext(app, editor, viewHint);
  if (context === null) return null;
  const { markdown, view: codeMirror, sourcePath, ownerDocument } = context;
  const bindingIsCurrent = (): boolean => isActive() && context.isCurrent();
  const isCurrent = (): boolean => bindingIsCurrent() && reparseUnchangedTable(editor.getValue(), table) !== null;
  return {
    ownerDocument, draftRoot: markdown.containerEl, sourcePath, isCurrent,
    apply: (operation) => {
      if (!bindingIsCurrent()) return null;
      const source = editor.getValue();
      const snapshot = new TableDocumentSnapshot(source);
      const current = reparseUnchangedTable(snapshot, table);
      if (current === null) return null;
      const candidate = operation(source, current);
      if (candidate === null) return null;
      const result = validateTableOperationInDocument(snapshot, current, candidate);
      if (!bindingIsCurrent() || editor.getValue() !== source) return null;
      if (result.changed) {
        codeMirror.dispatch({
          changes: { from: current.range.from, to: current.range.to, insert: result.source },
          selection: { anchor: current.range.from + result.source.length },
          ...tableWriteHistory(current, result.source, sourcePath, { row: 0, column: 0 }, { restorePresentation: true }),
        });
        const expected = source.slice(0, current.range.from) + result.source + source.slice(current.range.to);
        if (!bindingIsCurrent() || editor.getValue() !== expected) {
          throw new Error("Could not confirm the editor write. Check the note before retrying.");
        }
        codeMirror.focus();
      }
      return result;
    },
  };
}
