import {
  App,
  normalizePath,
  stringifyYaml,
  TFile,
  TFolder,
  type Editor,
  type MarkdownFileInfo,
} from "obsidian";

import {
  buildBasePromotionPlan,
  embeddedBaseSource,
  promotionBlockAt,
  promotionBlocks,
  TABLE_MEMBERSHIP_PROPERTY,
  type BasePromotionPlan,
  type PromotionBlockMetadata,
  type PromotionRecord,
} from "../core/base-promotion";
import type { StructuralTable } from "../core/model";
import { validateDocumentReplacement } from "../core/document-replacement";
import { reparseUnchangedTable } from "../core/table-snapshot";
import { replaceTableSource } from "../editor/table-replacement";

const RECORDS_FOLDER = "_structural-table-records";

export type BaseEditorInfo = () => Pick<MarkdownFileInfo, "file" | "editor"> | null;

export interface BaseEditorTarget {
  sourceFilePath: string;
  assertCurrent: () => void;
}

export function captureBaseEditorTarget(editor: Editor, getInfo: BaseEditorInfo,
  isCurrent: () => boolean = () => true): BaseEditorTarget {
  const file = getInfo()?.file;
  if (!isCurrent() || file == null || getInfo()?.editor !== editor) throw new Error("The source note is no longer open in this editor.");
  const sourceFilePath = file.path;
  return {
    sourceFilePath,
    assertCurrent: () => {
      const current = getInfo();
      if (!isCurrent() || current?.editor !== editor || current.file !== file || file.path !== sourceFilePath) {
        throw new Error("The source note changed while the operation was open.");
      }
    },
  };
}

export interface PreparedRecord {
  path: string;
  record: PromotionRecord;
  content: string;
}

export interface BasePromotionContentAcceptance {
  readonly prepared: PreparedBasePromotion;
}

export function acceptBasePromotionContent(prepared: PreparedBasePromotion): BasePromotionContentAcceptance {
  return Object.freeze({ prepared });
}

export interface PreparedBasePromotion {
  plan: BasePromotionPlan;
  sourceFilePath: string;
  directoryPath: string;
  manifestPath: string;
  replacementSource: string;
  records: PreparedRecord[];
  manifestContent: string;
}

interface PromotionManifest {
  version: 1 | 2;
  pluginVersion: string;
  tableId: string;
  sourceFilePath: string;
  originalTableSource: string;
  replacementSource: string;
  createdAt: string;
  records: { recordId?: string; path: string }[];
}

function parentPath(path: string): string {
  const slash = path.lastIndexOf("/");
  return slash < 0 ? "" : path.slice(0, slash);
}

function joinedPath(...parts: string[]): string {
  return normalizePath(parts.filter((part) => part !== "").join("/"));
}

function lineEnding(source: string): "\r\n" | "\r" | "\n" {
  if (source.includes("\r\n")) return "\r\n";
  if (source.includes("\r")) return "\r";
  return "\n";
}

function applyLineEnding(source: string, ending: string): string {
  return source.replace(/\r\n|\r|\n/gu, ending);
}

function recordContent(
  tableId: string,
  record: PromotionRecord,
  membershipProperty = TABLE_MEMBERSHIP_PROPERTY,
): string {
  const frontmatter = {
    ...record.values,
    [membershipProperty]: [tableId],
  };
  return `---\n${stringifyYaml(frontmatter).trimEnd()}\n---\n`;
}

function randomId(prefix: "stb"): string {
  const uuid = activeWindow.crypto.randomUUID().replace(/-/gu, "");
  return `${prefix}_${uuid}`;
}

export function recordFileNameIdentity(fileName: string): string {
  return fileName.normalize("NFC").toLowerCase();
}

function recordNameAllocator(existing: readonly string[] = []): (stem: string) => string {
  const used = new Set(existing.map(recordFileNameIdentity));
  const nextSuffix = new Map<string, number>();
  return (stem) => {
    let fileName = `${stem}.md`;
    const family = recordFileNameIdentity(fileName);
    let suffix = nextSuffix.get(family) ?? 2;
    let identity = family;
    while (used.has(identity)) {
      fileName = `${stem} ${suffix}.md`;
      identity = recordFileNameIdentity(fileName);
      suffix += 1;
    }
    nextSuffix.set(family, suffix);
    used.add(identity);
    return fileName;
  };
}

function uniqueRecordPaths(directory: string, plan: BasePromotionPlan): PreparedRecord[] {
  const allocate = recordNameAllocator();
  return plan.records.map(record => ({
    path: joinedPath(directory, allocate(record.fileStem)), record, content: recordContent(plan.tableId, record),
  }));
}

function matchingPromotionBlock(editor: Editor, expected: PromotionBlockMetadata): PromotionBlockMetadata | null {
  const matches = promotionBlocks(editor.getValue(), expected.recoveredSourcePath).filter((candidate) =>
    candidate.tableId === expected.tableId
    && candidate.manifestPath === expected.manifestPath
    && candidate.source === expected.source);
  return matches.length === 1 ? matches[0] ?? null : null;
}

function promotionManifest(value: unknown): PromotionManifest | null {
  if (typeof value !== "object" || value === null) return null;
  const source = value as Partial<PromotionManifest>;
  if (
    (source.version !== 1 && source.version !== 2)
    || typeof source.pluginVersion !== "string"
    || source.pluginVersion.trim() === ""
    || typeof source.tableId !== "string"
    || typeof source.sourceFilePath !== "string"
    || typeof source.originalTableSource !== "string"
    || typeof source.replacementSource !== "string"
    || !Array.isArray(source.records)
  ) return null;
  return source as PromotionManifest;
}

async function readPromotionManifest(app: App, expected: PromotionBlockMetadata): Promise<PromotionManifest> {
  const manifestFile = app.vault.getFileByPath(expected.manifestPath);
  if (manifestFile === null) throw new Error("The promotion manifest could not be found.");
  const manifest = promotionManifest(JSON.parse(await app.vault.read(manifestFile)) as unknown);
  if (manifest === null || manifest.tableId !== expected.tableId) {
    throw new Error("The promotion manifest does not match this Base.");
  }
  if (expected.recoveredSourcePath !== undefined) {
    const original = promotionBlockAt(manifest.replacementSource, 1);
    if (manifest.sourceFilePath !== expected.recoveredSourcePath
      || original?.tableId !== expected.tableId || original.manifestPath !== expected.manifestPath) {
      throw new Error("The recovery manifest does not prove ownership of this Base.");
    }
  }
  return manifest;
}

export async function assertRecoveredPromotionOwnership(
  app: App,
  expected: PromotionBlockMetadata,
): Promise<void> {
  if (expected.recoveredSourcePath === undefined) return;
  await readPromotionManifest(app, expected);
}

export class BasePromotionService {
  private disposed = false;

  constructor(
    private readonly app: App,
    private readonly pluginVersion = "0.4.0",
  ) {}

  dispose(): void { this.disposed = true; }

  assertActive(): void {
    if (this.disposed) throw new Error("The Base operation stopped because the plugin was unloaded.");
  }

  prepare(table: StructuralTable, sourceFile: TFile): PreparedBasePromotion {
    this.assertActive();
    let tableId = randomId("stb");
    let directoryPath = joinedPath(parentPath(sourceFile.path), RECORDS_FOLDER, tableId);
    for (let attempt = 0; attempt < 10 && this.app.vault.getAbstractFileByPath(directoryPath) !== null; attempt += 1) {
      tableId = randomId("stb");
      directoryPath = joinedPath(parentPath(sourceFile.path), RECORDS_FOLDER, tableId);
    }
    if (this.app.vault.getAbstractFileByPath(directoryPath) !== null) {
      throw new Error("Could not allocate a unique record folder.");
    }
    const plan = buildBasePromotionPlan(table, tableId);
    const manifestPath = joinedPath(directoryPath, "_promotion.json");
    const replacementSource = applyLineEnding(embeddedBaseSource(plan, manifestPath), lineEnding(table.source));
    const records = uniqueRecordPaths(directoryPath, plan);
    const manifest: PromotionManifest = {
      version: 2,
      pluginVersion: this.pluginVersion,
      tableId,
      sourceFilePath: sourceFile.path,
      originalTableSource: table.source,
      replacementSource,
      createdAt: new Date().toISOString(),
      records: records.map(({ path }) => ({ path })),
    };
    return {
      plan,
      sourceFilePath: sourceFile.path,
      directoryPath,
      manifestPath,
      replacementSource,
      records,
      manifestContent: `${JSON.stringify(manifest, null, 2)}\n`,
    };
  }

  async execute(
    editor: Editor,
    expected: StructuralTable,
    prepared: PreparedBasePromotion,
    target: BaseEditorTarget,
    acceptance?: BasePromotionContentAcceptance,
  ): Promise<void> {
    this.assertActive();
    if (prepared.plan.blockers.length > 0) {
      throw new Error("Resolve every blocking structural conversion issue before upgrading this table to a Base.");
    }
    if (prepared.plan.contentReport.requiresAcceptance && acceptance?.prepared !== prepared) {
      throw new Error("Review and accept the listed content and display differences before upgrading this table to a Base.");
    }
    target.assertCurrent();
    if (target.sourceFilePath !== prepared.sourceFilePath) {
      throw new Error("The source note changed while the Base upgrade was open.");
    }
    if (this.app.vault.getAbstractFileByPath(prepared.directoryPath) !== null) {
      throw new Error("The target record folder already exists.");
    }
    const current = reparseUnchangedTable(editor.getValue(), expected);
    if (current === null) throw new Error("The table changed while the preview was open.");
    await this.ensureFolder(parentPath(prepared.directoryPath));
    this.assertActive();
    target.assertCurrent();
    const createdDirectory = await this.app.vault.createFolder(prepared.directoryPath);
    let createdRecords = 0;
    try {
      for (const record of prepared.records) {
        this.assertActive();
        target.assertCurrent();
        await this.app.vault.create(record.path, record.content);
        createdRecords += 1;
      }
      this.assertActive();
      target.assertCurrent();
      await this.app.vault.create(prepared.manifestPath, prepared.manifestContent);
      this.assertActive();
      const verified = reparseUnchangedTable(editor.getValue(), current);
      if (verified === null) throw new Error("The table changed while records were being created.");
      target.assertCurrent();
      if (!replaceTableSource(editor, verified, prepared.replacementSource, () => {
        this.assertActive(); target.assertCurrent(); return true;
      })) throw new Error("Could not confirm the Base replacement in the editor. Check the note before retrying.");
    } catch (error) {
      // Vault reads cannot atomically authorize trashing. A sync client, plugin or user
      // may change even an already-checked file before trashFile() removes the folder.
      // Retain all partial output and leave cleanup to an explicit user decision.
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(
        `Base upgrade failed; generated files were left in place for review. Completed records: ${createdRecords}/${prepared.records.length}. Record folder: ${createdDirectory.path}. Original failure: ${detail}`,
      );
    }
  }

  async restore(editor: Editor, expected: PromotionBlockMetadata, target: BaseEditorTarget, previewSource: string): Promise<void> {
    this.assertActive();
    target.assertCurrent();
    if (matchingPromotionBlock(editor, expected) === null) {
      throw new Error("The promoted Base changed before it could be restored.");
    }
    const manifest = await this.readManifest(expected);
    this.assertActive();
    target.assertCurrent();
    if (manifest.originalTableSource !== previewSource) {
      throw new Error("The recovery manifest changed after the preview was opened.");
    }
    const current = matchingPromotionBlock(editor, expected);
    if (current === null) {
      throw new Error("The promoted Base changed while its recovery manifest was being read.");
    }
    if (!validateDocumentReplacement(editor.getValue(), current.range, manifest.originalTableSource, true)) {
      throw new Error("The restored table would change neighboring content or hide source cells. Add a blank line around the Base and retry.");
    }
    const before = editor.getValue();
    const expectedSource = before.slice(0, current.range.from) + manifest.originalTableSource + before.slice(current.range.to);
    editor.replaceRange(
      manifest.originalTableSource,
      editor.offsetToPos(current.range.from),
      editor.offsetToPos(current.range.to),
    );
    this.assertActive();
    target.assertCurrent();
    if (editor.getValue() !== expectedSource) throw new Error("Could not confirm the restored table in the editor. Check the note before retrying.");
  }

  async restorationSource(expected: PromotionBlockMetadata): Promise<string> {
    this.assertActive();
    const manifest = await this.readManifest(expected);
    this.assertActive();
    return manifest.originalTableSource;
  }

  async createRecord(sourceFile: TFile, metadata: PromotionBlockMetadata): Promise<TFile> {
    this.assertActive();
    if (metadata.recoveredSourcePath !== undefined) await this.readManifest(metadata);
    this.assertActive();
    const directory = joinedPath(parentPath(sourceFile.path), RECORDS_FOLDER, metadata.tableId);
    await this.ensureFolder(directory);
    this.assertActive();
    const folder = this.app.vault.getAbstractFileByPath(directory);
    if (!(folder instanceof TFolder)) throw new Error(`The record folder is no longer available: ${directory}`);
    const allocate = recordNameAllocator(folder.children.map(child => child.name));
    const path = joinedPath(directory, allocate("Record"));
    const values = Object.fromEntries(metadata.propertyKeys.map((key) => [key, ""]));
    const created = await this.app.vault.create(path, recordContent(metadata.tableId, {
      fileStem: "Record",
      values,
    }, metadata.membershipProperty ?? TABLE_MEMBERSHIP_PROPERTY));
    if (this.disposed) {
      throw new Error(`The Base operation stopped because the plugin was unloaded. The created record was retained: ${created.path}`);
    }
    return created;
  }

  private async ensureFolder(path: string): Promise<void> {
    this.assertActive();
    if (path === "") return;
    const segments = normalizePath(path).split("/");
    let current = "";
    for (const segment of segments) {
      this.assertActive();
      current = joinedPath(current, segment);
      const existing = this.app.vault.getAbstractFileByPath(current);
      if (existing instanceof TFile) throw new Error(`A file blocks the target folder: ${current}`);
      if (existing === null) await this.app.vault.createFolder(current);
    }
  }

  private async readManifest(expected: PromotionBlockMetadata): Promise<PromotionManifest> {
    this.assertActive();
    const manifest = await readPromotionManifest(this.app, expected);
    this.assertActive();
    return manifest;
  }
}
