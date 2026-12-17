import { describe, expect, it } from "vitest";

import {
  DEFAULT_SETTINGS,
  normalizeStoredSettings,
  sanitizeSettings,
} from "../src/config/settings";

describe("sanitizeSettings", () => {
  it("only enables structural deletion for recognized opt-in values", () => {
    for (const value of [undefined, true, "all", "clear", null]) {
      expect(sanitizeSettings({ deleteKeyBehavior: value }).deleteKeyBehavior).toBe("clear");
    }
    for (const value of ["table", "structure"]) {
      expect(sanitizeSettings({ deleteKeyBehavior: value }).deleteKeyBehavior).toBe(value);
    }
  });

  it("returns safe defaults for unknown data", () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it("accepts supported values and rejects unsupported ones", () => {
    expect(sanitizeSettings({
      language: "zh-CN",
      density: "compact",
      layout: "content-center",
      zebraRows: true,
      takeOverOrdinaryTables: true,
      convertHtmlTablePaste: false,
      warnPluginConflicts: false,
    })).toMatchObject({
      language: "zh-CN",
      density: "compact",
      layout: "content-center",
      zebraRows: true,
      takeOverOrdinaryTables: true,
      convertHtmlTablePaste: false,
      warnPluginConflicts: false,
    });
    expect(sanitizeSettings({ language: "xx", density: "dense", layout: "wide" })).toMatchObject({
      language: "auto", density: "theme", layout: "theme", appearance: "theme",
    });
  });

  it("keeps existing spacing and layouts while defaulting new appearance to the theme", () => {
    expect(sanitizeSettings({ density: "comfortable", layout: "pane" })).toMatchObject({
      density: "comfortable", layout: "pane", appearance: "theme",
    });
    for (const appearance of ["theme", "grid", "three-line"]) {
      expect(sanitizeSettings({ appearance, density: "theme", layout: "theme" })).toMatchObject({
        appearance, density: "theme", layout: "theme",
      });
    }
    expect(sanitizeSettings({ appearance: "unknown" }).appearance).toBe("theme");
  });

  it("keeps ordinary-table takeover opt-in", () => {
    expect(DEFAULT_SETTINGS.takeOverOrdinaryTables).toBe(false);
    expect(sanitizeSettings({ takeOverOrdinaryTables: true }).takeOverOrdinaryTables).toBe(true);
    expect(sanitizeSettings({ takeOverOrdinaryTables: "true" }).takeOverOrdinaryTables).toBe(false);
  });

  it("migrates legacy width values to table layouts", () => {
    expect(sanitizeSettings({ width: "content" }).layout).toBe("content-left");
    expect(sanitizeSettings({ width: "full" }).layout).toBe("pane");
    expect(sanitizeSettings({ layout: "content-left", width: "full" }).layout).toBe("content-left");
  });

  it("migrates the unversioned legacy object once into schema 1", () => {
    const legacy = { density: "compact", width: "full", zebraRows: true };
    const before = structuredClone(legacy);
    const migrated = normalizeStoredSettings(legacy);

    expect(migrated).toEqual({
      state: "writable",
      requiresMigration: true,
      data: {
        schemaVersion: 1,
        settings: expect.objectContaining({
          density: "compact",
          layout: "pane",
          zebraRows: true,
        }),
      },
    });
    expect(legacy).toEqual(before);
    if (migrated.state === "writable") {
      expect(normalizeStoredSettings(migrated.data)).toEqual({
        ...migrated,
        requiresMigration: false,
      });
    }
  });

  it("loads schema 1 normally with pure, idempotent, detached normalization", () => {
    const stored = {
      schemaVersion: 1,
      settings: { density: "compact", layout: "content-center" },
    };
    const before = structuredClone(stored);
    const first = normalizeStoredSettings(stored);

    expect(first).toMatchObject({
      state: "writable",
      requiresMigration: false,
      data: {
        schemaVersion: 1,
        settings: { density: "compact", layout: "content-center" },
      },
    });
    expect(stored).toEqual(before);
    if (first.state === "writable") {
      const second = normalizeStoredSettings(first.data);
      expect(second).toEqual(first);
      first.data.settings.density = "comfortable";
      expect(stored).toEqual(before);
    }
  });

  it("fails closed for future and malformed explicit schemas", () => {
    const candidates: unknown[] = [
      { schemaVersion: 2, settings: { density: "compact", futureField: true } },
      { schemaVersion: "1", settings: { density: "compact" } },
      { schemaVersion: 1, settings: null },
      { schemaVersion: undefined, settings: { density: "compact" } },
    ];

    for (const candidate of candidates) {
      const before = structuredClone(candidate);
      expect(normalizeStoredSettings(candidate)).toMatchObject({
        state: "incompatible",
        settings: DEFAULT_SETTINGS,
      });
      expect(candidate).toEqual(before);
    }
  });

  it("does not migrate a fresh installation with no stored data", () => {
    expect(normalizeStoredSettings(null)).toEqual({
      state: "writable",
      requiresMigration: false,
      data: { schemaVersion: 1, settings: DEFAULT_SETTINGS },
    });
  });
});
