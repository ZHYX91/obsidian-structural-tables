import { describe, expect, it, vi } from "vitest";

type Options = { cls?: string; text?: string; attr?: Record<string, string>; href?: string };

class MockElement {
  static activeElement: MockElement | null = null;
  readonly children: MockElement[] = [];
  readonly attributes = new Map<string, string>();
  readonly listeners = new Map<string, (() => void)[]>();
  textContent = "";
  hidden = false;
  open = false;
  disabled = false;
  readonly ownerDocument = {
    defaultView: null,
    get activeElement(): MockElement | null { return MockElement.activeElement; },
  };
  type = "";
  tabIndex = 0;
  id = "";
  isConnected = true;
  scrollTop = 0;
  constructor(readonly tag = "div") {}

  empty(): void {
    const descendants = this.descendants();
    for (const child of descendants) child.isConnected = false;
    if (MockElement.activeElement && descendants.includes(MockElement.activeElement)) MockElement.activeElement = null;
    this.children.length = 0;
    this.scrollTop = 0;
  }
  addClass(cls: string): void { this.attributes.set("class", cls); }
  toggleClass(cls: string, enabled: boolean): void { if (enabled) this.addClass(cls); }
  createDiv(options?: Options): MockElement { return this.createEl("div", options); }
  createSpan(options?: Options): MockElement { return this.createEl("span", options); }
  createEl(tag: string, options?: Options): MockElement {
    const el = new MockElement(tag);
    el.textContent = options?.text ?? "";
    if (options?.cls) el.addClass(options.cls);
    if (options?.href) el.setAttribute("href", options.href);
    for (const [key, value] of Object.entries(options?.attr ?? {})) el.setAttribute(key, value);
    this.children.push(el);
    return el;
  }
  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
    if (name === "id") this.id = value;
  }
  addEventListener(event: string, callback: () => void): void {
    const items = this.listeners.get(event) ?? [];
    items.push(callback);
    this.listeners.set(event, items);
  }
  removeEventListener(type: string, listener: () => void): void {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter(item => item !== listener));
  }
  trigger(event: string): void { for (const callback of this.listeners.get(event) ?? []) callback(); }
  descendants(): MockElement[] { return this.children.flatMap(child => [child, ...child.descendants()]); }
  querySelector(selector: string): MockElement | null {
    return this.descendants().find(element => selector === `#${element.id}`) ?? null;
  }
  scrollIntoView(): void {}
  focus(): void { MockElement.activeElement = this; }
  cloneNode(): MockElement { return new MockElement(this.tag); }
  replaceWith(_replacement: MockElement): void {}
  remove(): void {}
}

class MockInput {
  static created: MockInput[] = [];
  readonly options = new Map<string, string>();
  value = "";
  change: ((value: string) => Promise<void>) | undefined;
  constructor(readonly selectEl: MockElement) { MockInput.created.push(this); }
  addOption(value: string, label: string): this { this.options.set(value, label); return this; }
  setValue(value: string): this { this.value = value; return this; }
  onChange(callback: (value: string) => Promise<void>): this { this.change = callback; return this; }
}

const descriptions = new Map<string, string>();

vi.mock("obsidian", () => ({
  getLanguage: () => "en",
  App: class {},
  PluginSettingTab: class {
    containerEl = new MockElement();
    getSettingDefinitions(): [] { return []; }
    hide(): void {}
  },
  Setting: class {
    private name = "";
    constructor(private readonly container: MockElement) {}
    setName(name: string): this { this.name = name; return this; }
    setDesc(text: string): this { descriptions.set(this.name, text); return this; }
    setHeading(): this { this.container.createEl("h2", { text: this.name }); return this; }
    addDropdown(callback: (input: MockInput) => void): this {
      callback(new MockInput(this.container.createEl("select")));
      return this;
    }
    addToggle(callback: (input: MockInput) => void): this {
      callback(new MockInput(this.container.createEl("input", { attr: { "aria-label": this.name } })));
      return this;
    }
  },
}));

describe("Structural Tables settings export guide", () => {
  it("renders one focusable panel labelled by the selected tab", async () => {
    const { StructuralTablesSettingTab } = await import("../src/app/settings-tab");
    const { DEFAULT_SETTINGS } = await import("../src/config/settings");
    const plugin = {
      settings: { ...DEFAULT_SETTINGS, language: "en" },
      settingsSaveStatus: () => ({ state: "saved", error: null }),
      subscribeSettingsSaveStatus: () => () => undefined,
    };
    const tab = new StructuralTablesSettingTab({} as never, plugin as never);
    expect(tab.getSettingDefinitions()).toEqual([]);
    tab.display();
    const container = tab.containerEl as unknown as MockElement;
    const role = (name: string) => container.descendants().filter(el => el.attributes.get("role") === name);
    const [tabList] = role("tablist");
    expect(role("tablist")).toHaveLength(1);
    expect(tabList?.attributes.get("aria-label")).toBe("Structural Tables");
    expect(tabList?.attributes.get("aria-orientation")).toBe("horizontal");
    expect(container.descendants().filter(el => el.tag === "h2" && el.textContent === "Structural Tables")).toHaveLength(0);
    const readPanel = (selectedId: string) => {
      const panels = role("tabpanel");
      expect(panels).toHaveLength(1);
      const [panel] = panels;
      const selected = role("tab").filter(button => button.attributes.get("aria-selected") === "true");
      expect(selected.map(button => button.id)).toEqual([selectedId]);
      expect(panel!.attributes.get("aria-labelledby")).toBe(selectedId);
      expect(panel!.attributes.get("tabindex")).toBe("0");
      for (const button of role("tab")) {
        expect(button.attributes.get("aria-controls")).toBe(panel!.id);
        expect(button.tabIndex).toBe(button.id === selectedId ? 0 : -1);
      }
      return panel!;
    };
    const initial = readPanel("structural-tables-settings-tab-general");
    const views = "#structural-tables-settings-tab-views";
    container.querySelector(views)!.trigger("click");
    const active = readPanel(views.slice(1));
    expect(initial.isConnected).toBe(false);
    expect(MockElement.activeElement).toBe(container.querySelector(views));
    expect(active.descendants().some(el => el.attributes.get("aria-label") === "Enable this plugin for ordinary Markdown tables")).toBe(true);
  });

  it("explains the selected delete behavior immediately", async () => {
    MockInput.created.length = 0;
    const { StructuralTablesSettingTab } = await import("../src/app/settings-tab");
    const { DEFAULT_SETTINGS } = await import("../src/config/settings");
    const plugin = {
      settings: { ...DEFAULT_SETTINGS, language: "zh-CN" },
      settingsSaveStatus: () => ({ state: "saved", error: null }),
      subscribeSettingsSaveStatus: () => () => undefined,
      updateSettings: vi.fn(),
    };
    const tab = new StructuralTablesSettingTab({} as never, plugin as never);
    tab.display();
    const dropdown = MockInput.created.find(input => input.options.has("structure"))!;
    expect(dropdown.value).toBe("clear");
    expect(descriptions.get("删除键行为")).toContain("保留行列");
    await dropdown.change!("table");
    expect(plugin.updateSettings).toHaveBeenCalledWith({ deleteKeyBehavior: "table" });
    expect(descriptions.get("删除键行为")).toContain("选中全部单元格");
    await dropdown.change!("structure");
    expect(descriptions.get("删除键行为")).toContain("完整行");
  });

  it("offers native language names and changes the RTL surface without changing note data", async () => {
    MockInput.created.length = 0;
    const { StructuralTablesSettingTab } = await import("../src/app/settings-tab");
    const { DEFAULT_SETTINGS } = await import("../src/config/settings");
    const plugin = {
      settings: { ...DEFAULT_SETTINGS, language: "ar" },
      settingsSaveStatus: () => ({ state: "saved", error: null }),
      subscribeSettingsSaveStatus: () => () => undefined,
      updateSettings: vi.fn(async (update: { language: string }) => { Object.assign(plugin.settings, update); }),
    };
    const tab = new StructuralTablesSettingTab({} as never, plugin as never);
    tab.display();
    const dropdown = MockInput.created[0]!;
    expect([...dropdown.options.entries()].slice(1)).toEqual([
      ["en", "English"], ["zh-CN", "简体中文"], ["zh-TW", "繁體中文"], ["ja", "日本語"],
      ["ko", "한국어"], ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"],
      ["pt-BR", "Português (Brasil)"], ["ru", "Русский"], ["vi", "Tiếng Việt"], ["ar", "العربية"],
    ]);
    expect(dropdown.value).toBe("ar");
    const container = tab.containerEl as unknown as MockElement;
    expect(container.attributes.get("dir")).toBe("rtl");
    container.scrollTop = 80;
    dropdown.selectEl.focus();
    await dropdown.change!("ja");
    expect(plugin.updateSettings).toHaveBeenCalledWith({ language: "ja" });
    expect(container.attributes.get("dir")).toBe("ltr");
    expect(container.attributes.get("lang")).toBe("ja");
    expect(dropdown.selectEl.isConnected).toBe(false);
    expect(MockElement.activeElement).toBe(container.querySelector("#structural-tables-settings-language"));
    expect(container.scrollTop).toBe(80);
  });

  it("renders a safe community link in General and does not repeat it on Views", async () => {
    const { StructuralTablesSettingTab } = await import("../src/app/settings-tab");
    const { DEFAULT_SETTINGS } = await import("../src/config/settings");
    const plugin = {
      settings: { ...DEFAULT_SETTINGS, language: "zh-CN" },
      settingsSaveStatus: () => ({ state: "saved", error: null }),
      subscribeSettingsSaveStatus: (listener: (status: unknown) => void) => {
        listener({ state: "saved", error: null });
        return () => undefined;
      },
      updateSettings: async () => undefined,
    };
    const tab = new StructuralTablesSettingTab({} as never, plugin as never);
    tab.display();
    const container = tab.containerEl as unknown as MockElement;
    const elements = container.descendants();
    const activePanel = elements.find((element) => element.attributes.get("role") === "tabpanel")!;
    for (const tabButton of elements.filter((element) => element.attributes.get("role") === "tab")) {
      expect(container.querySelector("#" + tabButton.attributes.get("aria-controls"))).toBe(activePanel);
    }
    const links = elements.filter(element => element.tag === "a");
    const guide = links.find(element => element.textContent === "使用指南");
    const report = links.find(element => element.textContent === "报告问题");
    expect(guide?.attributes.get("href")).toBe("https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.zh-CN.md");
    expect(report?.attributes.get("href")).toBe("https://github.com/ZHYX91/obsidian-structural-tables/issues/new/choose");
    const link = links.find(element => element.attributes.get("href") === "https://obsidian.md/plugins?id=docwen-assistant");
    expect(link?.attributes.get("href")).toBe("https://obsidian.md/plugins?id=docwen-assistant");
    expect(link?.attributes.get("target")).toBe("_blank");
    expect(link?.attributes.get("rel")).toBe("noopener noreferrer");
    const details = elements.find(element => element.tag === "details"
      && element.attributes.get("class") === "structural-tables-settings-export-guide");
    expect(details).toBeDefined();
    const summaries = details?.children.filter(element => element.tag === "summary") ?? [];
    expect(summaries).toHaveLength(1);
    expect(summaries[0]!.textContent).toBe("复杂表格与 Word 互转");
    expect(summaries[0]!.children).toHaveLength(0);
    // The compatibility explanation is deliberately visible outside details.
    const brief = elements.find(element =>
      element.attributes.get("class") === "structural-tables-settings-export-brief");
    expect(brief?.textContent).toContain("普通转换工具可能无法正确识别");
    expect(brief?.textContent).not.toContain("DocWen");
    expect(details?.descendants()).not.toContain(brief);
    const body = details?.children.find(element => element.attributes.get("class") === "structural-tables-settings-export-guide-body");
    expect(body?.children).toContain(link);
    const instructions = body?.children.find(element => element.tag === "dl")?.children ?? [];
    expect(instructions.map(element => element.tag)).toEqual(["dt", "dd", "dt", "dd", "dt", "dd"]);
    expect(instructions.filter(element => element.tag === "dt").map(element => element.textContent))
      .toEqual(["导出为 Word", "从 Word 导回 Markdown", "适用平台"]);
    expect(instructions[1]?.textContent).toContain("输入扩展");
    expect(instructions[3]?.textContent).toContain("输出扩展");
    expect(instructions[5]?.textContent).toContain("另行安装的本机 DocWen");
    expect(details?.open).toBe(false);
    details!.open = true;
    container.querySelector("#structural-tables-settings-tab-general")!.trigger("click");
    expect(container.descendants().find(element => element.tag === "details")).toBe(details);
    expect(container.descendants()).toContain(activePanel);

    const views = elements.find(element => element.attributes.get("role") === "tab"
      && element.textContent === "视图");
    expect(views).toBeDefined();
    views?.trigger("click");
    expect(container.descendants().some(element => element.tag === "a")).toBe(false);
    container.querySelector("#structural-tables-settings-tab-general")!.trigger("click");
    expect(container.descendants().find(el => el.tag === "details")?.open).toBe(true);
    tab.hide();
    tab.display();
    expect(container.descendants().find(el => el.tag === "details")?.open).toBe(false);
  });
});
