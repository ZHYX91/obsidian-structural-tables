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
});
