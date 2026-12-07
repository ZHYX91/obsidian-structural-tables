import type { TransactionSpec } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";
import { editorInfoField } from "obsidian";

import type { StructuralTable } from "../core/model";
import { editCellAndTransform, editCellContent } from "../core/operations";
import { validateTableOperationInDocument } from "../core/table-operation-document";
import { reparseUnchangedTable, TableDocumentSnapshot } from "../core/table-snapshot";
import type { TableOperation } from "./table-menu";
import type { TableCellCoordinate } from "./table-selection";

export function bindCellDraftWrite(view: EditorView, ownerDocument: Document, sourcePath: string) {
  const originalInfo = view.state.field(editorInfoField, false);
  const file = originalInfo?.file;
  const editor = originalInfo?.editor;

  const isCurrent = (): boolean => {
    if (!view.dom.isConnected || view.dom.ownerDocument !== ownerDocument) return false;
    const info = view.state.field(editorInfoField, false);
    return info?.file === file && info?.editor === editor && (file == null || file.path === sourcePath);
  };

  const prepare = (table: StructuralTable, cell: TableCellCoordinate, text: string, operation?: TableOperation) => {
    const snapshot = new TableDocumentSnapshot(view.state.doc.toString());
    const current = reparseUnchangedTable(snapshot, table);
    if (current === null) return null;

    const candidate = operation === undefined
      ? editCellContent(current, cell.row, cell.column, text)
      : editCellAndTransform(current, cell.row, cell.column, text, operation);
    const result = validateTableOperationInDocument(snapshot, current, candidate);
    if (view.state.doc.toString() !== snapshot.source) return null;

    const expectedSource = result.changed
      ? snapshot.source.slice(0, current.range.from) + result.source + snapshot.source.slice(current.range.to)
      : snapshot.source;
    return { current, result, expectedSource };
  };

  const dispatchConfirmed = (transaction: TransactionSpec, expectedSource: string): boolean => {
    try {
      view.dispatch(transaction);
      // Dispatch may replace the widget synchronously. Confirm the source
      // editor and note here, even when the old widget is disconnected.
      return isCurrent() && view.state.doc.toString() === expectedSource;
    } catch {
      // A thrown dispatch can already have written. Keep the draft and leave
      // the editor's current document intact.
      return false;
    }
  };

  return { isCurrent, prepare, dispatchConfirmed };
}
