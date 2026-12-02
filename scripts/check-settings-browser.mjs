import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { startBrowserHarness } from "./browser-harness-runner.mjs";

const css = await readFile("styles.css", "utf8");
const { outputFiles } = await build({
  entryPoints: ["src/app/native-setting-fields.ts"], format: "iife", globalName: "fields", bundle: true, write: false,
});
const session = await startBrowserHarness({ name: "settings" });
try {
  const html = `<!doctype html><meta charset="utf-8"><style>
    .dropdown.is-measuring{position:absolute;visibility:hidden;width:max-content!important;max-width:none!important}
    .structural-tables-settings{box-sizing:border-box;width:260px;padding-inline:32px;overflow:auto;font:20px sans-serif}
    button{font:inherit;white-space:nowrap;padding:6px 16px;background:#fcc}
    :root{--input-height:32px;--size-4-2:8px;--size-4-3:12px;--size-4-5:20px;--size-2-1:4px;--background-modifier-border:#999;--font-ui-small:16px;--font-semibold:600;--interactive-accent:#7258c5}
    ${css}</style><main class="structural-tables-settings"><section class="setting-item">
    <div class="setting-item-name">Sprache</div><div class="setting-item-description">Anzeigesprache</div>
    <div class="setting-item-control"><select><option>Deutsch</option></select>
    <select class="dropdown is-measuring" aria-hidden="true" tabindex="-1">
      <option>${"Lokalisiertes Tabellenformat ".repeat(5)}</option></select></div></section>
    <div class="structural-tables-settings-panel">
      <div class="setting-item" style="display:flex;align-items:center"><div class="setting-item-info">
        <div class="setting-item-name" style="overflow:hidden">Abwechselnde Zeilenhintergründe</div></div><input type="checkbox"></div>
      <div class="structural-tables-settings-save-status" role="alert"><span>Ordner/UnbeschreibbarerDateipfad</span>
        <button type="button">Tentar novamente</button></div>
    </div></main>
    <section id="tab-settings" class="structural-tables-settings" style="width:220px">
      <div class="structural-tables-settings-tab-bar">
        <button class="structural-tables-settings-tab-scroll" data-direction="previous" aria-label="Previous tabs"></button>
        <div class="structural-tables-settings-tabs">
          <button class="structural-tables-settings-tab is-active" aria-selected="true">General</button>
          <button class="structural-tables-settings-tab">Verhalten</button>
          <button class="structural-tables-settings-tab">Erscheinungsbild</button>
        </div>
        <button class="structural-tables-settings-tab-scroll" data-direction="next" aria-label="Next tabs"></button>
      </div>
      <div class="structural-tables-settings-panel">Appearance preview</div>
    </section>
    <script>${outputFiles[0].text}</script><script>fields.connectNativeSettingFields(document.querySelector("main"))</script>`;
  await session.navigate("data:text/html;charset=utf-8," + encodeURIComponent(html));
  const desktopTabs = [];
  for (const direction of ["ltr", "rtl"]) {
    const result = await session.evaluate(`(() => {
      const root = document.querySelector("main"); root.dir = ${JSON.stringify(direction)};
      const visible = root.querySelector("select");
      visible.focus();
      const panel = root.querySelector(".structural-tables-settings-panel");
      const overflowing = [...panel.querySelectorAll(".setting-item, .setting-item-name, [role=alert], [role=alert] > *")]
        .some(el => el.scrollWidth > el.clientWidth + 1);
      const text = panel.querySelector("[role=alert] span").getBoundingClientRect();
      const retry = panel.querySelector("button").getBoundingClientRect();
      return { overflowing, wrapped: retry.top >= text.bottom, width: root.clientWidth, scroll: root.scrollWidth, measured: root.querySelector(".is-measuring").offsetWidth,
        label: document.getElementById(visible.getAttribute("aria-labelledby"))?.textContent, focused: visible === document.activeElement };
    })()`);
    assert.ok(result.measured > result.width);
    assert.ok(result.scroll <= result.width + 1);
    assert.equal(result.overflowing, false);
    assert.equal(result.wrapped, true);
    assert.equal(result.label, "Sprache");
    assert.ok(result.focused);
  }

  for (const direction of ["ltr", "rtl"]) {
    const geometry = await session.evaluate(`(() => {
      const root = document.querySelector("#tab-settings");
      root.dir = ${JSON.stringify(direction)};
      const bar = root.querySelector(".structural-tables-settings-tab-bar");
      const tabs = root.querySelector(".structural-tables-settings-tabs");
      const [active, , last] = tabs.querySelectorAll("button");
      tabs.scrollLeft = 0;
      root.style.removeProperty("--font-ui-small");
      const activeStyle = getComputedStyle(active);
      const originalFont = activeStyle.fontSize;
      const background = activeStyle.backgroundColor;
      const weight = Number(activeStyle.fontWeight);
      const initialHeight = active.getBoundingClientRect().height;
      root.style.setProperty("--font-ui-small", "22px");
      const enlargedFont = getComputedStyle(active).fontSize;
      const enlargedHeight = active.getBoundingClientRect().height;
      const viewport = tabs.getBoundingClientRect();
      const lastBefore = last.getBoundingClientRect();
      tabs.scrollLeft = (root.dir === "rtl" ? -1 : 1) * tabs.scrollWidth;
      const lastAfter = last.getBoundingClientRect();
      const intersection = Math.min(lastAfter.right, viewport.right) - Math.max(lastAfter.left, viewport.left);
      return { overflowed: tabs.scrollWidth > tabs.clientWidth, originalFont, enlargedFont,
        initialHeight, enlargedHeight, background, weight, scroll: tabs.scrollLeft, intersection,
        lastMoved: lastBefore.left !== lastAfter.left,
        panelGap: root.querySelector(".structural-tables-settings-panel").getBoundingClientRect().top - bar.getBoundingClientRect().bottom };
    })()`);
    assert.equal(geometry.background, "rgba(0, 0, 0, 0)", direction + ": host button fill leaked into tabs");
    assert.ok(geometry.weight >= 600, direction + ": selected tab is not visually emphasized");
    assert.ok(geometry.initialHeight >= 34, direction + ": rendered tab is shorter than 34px");
    assert.equal(geometry.originalFont, "16px");
    assert.equal(geometry.enlargedFont, "22px");
    assert.ok(geometry.enlargedHeight > geometry.initialHeight, direction + ": tab did not grow with its text");
    assert.ok(geometry.panelGap >= 20, direction + ": panel content touches the tab bar");
    assert.ok(geometry.overflowed && geometry.lastMoved && geometry.intersection > 0
      && (direction === "rtl" ? geometry.scroll < 0 : geometry.scroll > 0),
      direction + ": overflowing tabs cannot scroll into view");
    desktopTabs.push({ direction, ...geometry });
  }

  // Measure both tabs and paging controls in Chromium with a coarse primary pointer.
  const touchTabs = [];
  await session.command("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  try {
    for (const direction of ["ltr", "rtl"]) {
      const geometry = await session.evaluate(`(() => {
        const root = document.querySelector("#tab-settings");
        root.dir = ${JSON.stringify(direction)};
        root.style.removeProperty("--font-ui-small");
        const arrows = Array.from(root.querySelectorAll(".structural-tables-settings-tab-scroll"));
        const tabs = Array.from(root.querySelectorAll(".structural-tables-settings-tab"));
        const sizes = buttons => buttons.map(button => {
          const rect = button.getBoundingClientRect();
          return { width: rect.width, height: rect.height };
        });
        const arrowSizes = sizes(arrows);
        // Isolate the tabs' own minimum size from the arrows' grid row and long labels.
        const shortTab = tabs[1];
        const label = shortTab.textContent;
        try {
          shortTab.textContent = "A";
          for (const arrow of arrows) arrow.hidden = true;
          return { coarse: matchMedia("(pointer: coarse)").matches, arrows: arrowSizes, tabs: sizes(tabs) };
        } finally {
          shortTab.textContent = label;
          for (const arrow of arrows) arrow.hidden = false;
        }
      })()`);
      assert.equal(geometry.coarse, true, direction + ": browser fixture must expose a coarse pointer");
      assert.equal(geometry.arrows.length, 2, direction + ": both paging arrows must be rendered");
      assert.equal(geometry.tabs.length, 3, direction + ": all settings tabs must be rendered");
      for (const [controls, kind] of [[geometry.arrows, "arrow"], [geometry.tabs, "tab"]]) {
        for (const [index, rect] of controls.entries()) {
          assert.ok(rect.width >= 44, direction + ": " + kind + " " + index + " is narrower than 44px");
          assert.ok(rect.height >= 44, direction + ": " + kind + " " + index + " is shorter than 44px");
        }
      }
      touchTabs.push({ direction, ...geometry });
    }
  } finally {
    await session.command("Emulation.setTouchEmulationEnabled", { enabled: false });
  }
  await session.result({ status: "passed", desktopTabs, touchTabs });
} catch (error) {
  await session.diagnose(error);
  throw error;
} finally {
  await session.close();
}
