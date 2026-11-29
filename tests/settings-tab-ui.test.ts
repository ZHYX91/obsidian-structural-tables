import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { moveSettingsTabIndex } from "../src/app/settings-tab-navigation";

function tabKey(key: string) {
  return { key, defaultPrevented: false, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false };
}

describe("settings tab UI", () => {
  it.each(["defaultPrevented", "altKey", "ctrlKey", "metaKey", "shiftKey"] as const)(
    "leaves %s keyboard navigation to the caller",
    (flag) => {
      for (const key of ["ArrowLeft", "ArrowRight", "Home", "End"]) {
        expect(moveSettingsTabIndex(0, { ...tabKey(key), [flag]: true }, 3, "ltr")).toBeNull();
      }
    },
  );

  it("supports wrapping horizontal navigation in LTR and RTL", () => {
    expect(moveSettingsTabIndex(0, tabKey("ArrowRight"), 3, "ltr")).toBe(1);
    expect(moveSettingsTabIndex(0, tabKey("ArrowLeft"), 3, "ltr")).toBe(2);
    expect(moveSettingsTabIndex(0, tabKey("ArrowLeft"), 3, "rtl")).toBe(1);
    expect(moveSettingsTabIndex(0, tabKey("ArrowRight"), 3, "rtl")).toBe(2);
    expect(moveSettingsTabIndex(2, tabKey("Home"), 3, "ltr")).toBe(0);
    expect(moveSettingsTabIndex(0, tabKey("End"), 3, "ltr")).toBe(2);
    expect(moveSettingsTabIndex(1, tabKey("Enter"), 3, "ltr")).toBeNull();
  });

  it("uses one labelled tab panel without a duplicate plugin heading", () => {
    const source = readFileSync(
      fileURLToPath(new URL("../src/app/settings-tab.ts", import.meta.url)),
      "utf8",
    );
    expect(source).toContain('"aria-orientation": "horizontal"');
    expect(source).toContain('role: "tabpanel"');
    expect(source).toContain('tabindex: "0"');
    expect(source).toContain('t("settings.takeoverOrdinary")');
    expect(source).toContain('this.renderExportGuide(panels, t)');
    expect(source).toContain('"noopener noreferrer"');
    expect(source).toContain("https://obsidian.md/plugins?id=docwen-assistant");
    expect(source).not.toContain("getSettingDefinitions(");
    expect(source).not.toContain('setName(t("settings.title")).setHeading()');
  });

  it("keeps tabs scrollable, theme-neutral, scalable, and touch-sized", () => {
    const styles = readFileSync(
      fileURLToPath(new URL("../styles.css", import.meta.url)),
      "utf8",
    );
    expect(styles).toContain("overflow-x: auto");
    expect(styles).toContain("font-size: var(--font-ui-small);");
    expect(styles).toContain("background: transparent;");
    expect(styles).toContain("min-block-size: 34px");
    expect(styles).toContain("font-weight: var(--font-semibold);");
    expect(styles).toContain("margin-block-start: var(--size-4-5)");
    expect(styles).toMatch(/@media \(pointer: coarse\)[\s\S]*min-block-size: 44px/u);
  });

  it("uses span-aware edges, optional density, overlaid handles, and visible keyboard focus", () => {
    const styles = readFileSync(
      fileURLToPath(new URL("../styles.css", import.meta.url)),
      "utf8",
    );
    expect(styles).toContain('[data-structural-block-end="true"]');
    expect(styles).toContain('[data-structural-inline-end="true"]');
    expect(styles).toMatch(/\.structural-tables-table tr\s*\{\s*height: max\(1lh, var\(--structural-table-row-height, 2rem\), var\(--structural-table-touch-row-height, 0px\), var\(--structural-table-edit-row-height, 0px\)\)/u);
    expect(styles).toContain("--structural-table-row-height: 2.5rem");
    expect(styles).toMatch(/@media \(pointer: coarse\)[\s\S]*?--structural-table-touch-row-height: 2\.75rem/u);
    expect(styles).toContain(".structural-tables-row-handle.is-revealed");
    expect(styles).toMatch(/\.structural-tables-live-preview \{[\s\S]*?overflow: visible;[\s\S]*?\}/u);
    expect(styles).toMatch(/\.structural-tables-row-handle \{[\s\S]*?inset-inline-start: calc\(-1 \* var\(--structural-table-handle-gutter\)\)/u);
    expect(styles).toMatch(/@media \(pointer: coarse\)[\s\S]*?height: 2\.75rem/u);
    expect(styles).toMatch(/is-interactive :is\(th, td\):focus-visible[\s\S]*outline: 2px solid/u);
  });
});
