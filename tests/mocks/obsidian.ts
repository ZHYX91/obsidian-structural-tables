import { StateEffect, StateField } from "@codemirror/state";

export const Platform = { isMobileApp: false };
export function getIcon(_id: string): SVGSVGElement | null { return null; }
export function setIcon(parent: HTMLElement, id: string): void {
  const svg = parent.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("svg-icon");
  svg.dataset.icon = id;
  parent.replaceChildren(svg);
}
export function addIcon(_id: string, _svg: string): void {}
export function removeIcon(_id: string): void {}
export async function finishRenderMath(): Promise<void> {}

let mockUuid = 0;
export const activeWindow = {
  crypto: {
    randomUUID: () => {
      mockUuid += 1;
      return `00000000-0000-4000-8000-${String(mockUuid).padStart(12, "0")}`;
    },
  },
} as unknown as Window;

export class Component {
  private readonly cleanups: Array<() => void> = [];

  load(): void {}
  unload(): void {
    for (const cleanup of this.cleanups.splice(0).reverse()) cleanup();
  }

  register(callback: () => void): void {
    this.cleanups.push(callback);
  }

  registerEvent<T>(event: T): T {
    return event;
  }

  registerDomEvent(
    element: HTMLElement,
    type: string,
    callback: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    element.addEventListener(type, callback, options);
    this.cleanups.push(() => element.removeEventListener(type, callback, options));
  }
}

export class MarkdownRenderChild extends Component {
  constructor(public containerEl: HTMLElement) {
    super();
  }
}

export class MarkdownView {
  getMode(): "source" | "preview" { return "source"; }
  containerEl!: HTMLElement;
  editor!: object;
  file: TFile | null = null;
}

export let lastMenu: Menu | null = null;
const menusByEvent = new WeakMap<Event, Menu>();
function recordShownMenu(menu: Menu): void { lastMenu = menu; }

export class Menu {
  static useNativeMenu = false;
  useNativeMenu = Menu.useNativeMenu;
  setUseNativeMenu(value: boolean): this { this.useNativeMenu = value; return this; }
  readonly items: MenuItem[] = [];
  showAtPosition(_position: { x: number; y: number }): this { recordShownMenu(this); return this; }
  private readonly hideCallbacks: Array<() => void> = [];

  static forEvent(event: Event): Menu {
    const menu = menusByEvent.get(event) ?? new Menu();
    menusByEvent.set(event, menu);
    lastMenu = menu;
    return menu;
  }

  addItem(callback: (item: MenuItem) => void): this {
    const item = new MenuItem();
    callback(item);
    this.items.push(item);
    return this;
  }

  onHide(callback: () => void): void {
    this.hideCallbacks.push(callback);
  }

  hide(): this {
    for (const callback of this.hideCallbacks.splice(0)) callback();
    return this;
  }
}

export class MenuItem {
  title = "";
  icon: string | null = null;
  section = "";
  checked: boolean | null = null;
  warning = false;
  disabled = false;
  submenu: Menu | null = null;
  callback: (() => void) | null = null;

  setTitle(title: string): this { this.title = title; return this; }
  setIcon(icon: string | null): this { this.icon = icon; return this; }
  setSection(section: string): this { this.section = section; return this; }
  setChecked(checked: boolean | null): this { this.checked = checked; return this; }
  setWarning(warning: boolean): this { this.warning = warning; return this; }
  setDisabled(disabled: boolean): this { this.disabled = disabled; return this; }
  setSubmenu(): Menu { return this.submenu = new Menu(); }
  onClick(callback: () => void): this { this.callback = callback; return this; }
}

export const notices: string[] = [];

export class Notice {
  constructor(message: string) {
    notices.push(message);
  }
}

export class Plugin extends Component {
  app!: App;
  manifest = { version: "0.0.0" };
}

export class TAbstractFile {
  name: string;
  parent: TFolder | null = null;

  constructor(public path: string) {
    this.name = path.split("/").pop() ?? "";
  }
}

export class TFile extends TAbstractFile {
  extension: string;
  basename: string;

  constructor(path: string) {
    super(path);
    const dot = this.name.lastIndexOf(".");
    this.extension = dot < 0 ? "" : this.name.slice(dot + 1);
    this.basename = dot < 0 ? this.name : this.name.slice(0, dot);
  }
}

export class TFolder extends TAbstractFile {
  children: TAbstractFile[] = [];
}

export function normalizePath(path: string): string {
  return path.replace(/\\/gu, "/").replace(/\/{2,}/gu, "/").replace(/^\/+|\/+$/gu, "");
}

function yamlScalar(value: unknown): string {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "null";
}

export function stringifyYaml(value: Record<string, unknown>): string {
  const lines: string[] = [];
  for (const [key, item] of Object.entries(value)) {
    if (Array.isArray(item)) {
      lines.push(`${key}:`);
      for (const entry of item) lines.push(`  - ${yamlScalar(entry)}`);
    } else {
      lines.push(`${key}: ${yamlScalar(item)}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

export const MarkdownRenderer = {
  render: async (): Promise<void> => {},
};

export const editorLivePreviewField = StateField.define<boolean>({
  create: () => true,
  update: (value) => value,
});

type MockEditorInfo = { file?: { path: string } | null; editor?: object };
export const editorInfoChanged = StateEffect.define<MockEditorInfo>();
export const editorInfoField = StateField.define<MockEditorInfo>({
  create: () => ({ file: { path: "Test.md" }, editor: {} }),
  update: (value, transaction) => transaction.effects.find((effect) => effect.is(editorInfoChanged))?.value ?? value,
});

export function getLanguage(): string {
  return "en";
}

export const activeScopes: Scope[] = [];

interface MockScopeHandler {
  modifiers: string[] | null;
  key: string | null;
  callback: (event: KeyboardEvent) => boolean | void;
}

export class Scope {
  readonly handlers: MockScopeHandler[] = [];
  constructor(readonly parent?: Scope) {}
  register(modifiers: string[] | null, key: string | null, callback: (event: KeyboardEvent) => boolean | void): void {
    this.handlers.push({ modifiers, key, callback });
  }
}

function scopeKey(value: string | null): string | null {
  return value !== null && value.length === 1 ? value.toLowerCase() : value;
}

export type MockModKey = "ctrl" | "meta";
let mockModKey: MockModKey = "ctrl";

export function setMockModKey(value: MockModKey): void {
  mockModKey = value;
}

export function resetMockModKey(): void {
  mockModKey = "ctrl";
}

function scopeModifiersMatch(modifiers: string[] | null, event: KeyboardEvent): boolean {
  if (modifiers === null) return true;
  const wantsMod = modifiers.includes("Mod");
  const wantsCtrl = modifiers.includes("Ctrl") || (wantsMod && mockModKey === "ctrl");
  const wantsMeta = modifiers.includes("Meta") || (wantsMod && mockModKey === "meta");
  const wantsShift = modifiers.includes("Shift");
  const wantsAlt = modifiers.includes("Alt");
  return event.ctrlKey === wantsCtrl
    && event.metaKey === wantsMeta
    && event.shiftKey === wantsShift
    && event.altKey === wantsAlt;
}

/** Simulate Obsidian's active child Scope resolving before inherited parent hotkeys. */
export function dispatchScopeKey(event: KeyboardEvent): boolean {
  let scope = activeScopes[activeScopes.length - 1];
  while (scope !== undefined) {
    const handler = scope.handlers.find((candidate) =>
      scopeKey(candidate.key) === scopeKey(event.key)
      && scopeModifiersMatch(candidate.modifiers, event));
    if (handler !== undefined) {
      const result = handler.callback(event);
      if (result === false && !event.defaultPrevented) event.preventDefault();
      return true;
    }
    scope = scope.parent;
  }
  return false;
}

/** Scope capture runs before the textarea's keydown bubble listener. */
export function dispatchScopeCaptureThenDom(target: HTMLElement, event: KeyboardEvent): boolean {
  const handled = dispatchScopeKey(event);
  if (!event.cancelBubble) target.dispatchEvent(event);
  return handled;
}

export class App {
  readonly scope = new Scope();
  readonly keymap = {
    pushScope: (scope: Scope): void => { activeScopes.push(scope); },
    popScope: (scope: Scope): void => {
      const index = activeScopes.indexOf(scope);
      if (index >= 0) activeScopes.splice(index, 1);
    },
  };
}

export class Modal {
  readonly contentEl: HTMLElement;

  constructor(public app: App) {
    this.contentEl = typeof document === "undefined"
      ? {} as HTMLElement
      : document.createElement("div");
  }

  setTitle(_title: string): this { return this; }
  open(): void { document.body.appendChild(this.contentEl); this.onOpen(); }
  close(): void { this.onClose(); this.contentEl.remove(); }
  onOpen(): void {}
  onClose(): void {}
}

export class PluginSettingTab {
  containerEl: HTMLElement;

  constructor(public app: App, public plugin: unknown) {
    this.containerEl = typeof document === "undefined"
      ? {} as HTMLElement
      : document.createElement("div");
  }

  display(): void {}

  hide(): void {}
}

export class ButtonComponent {
  readonly buttonEl: HTMLButtonElement;

  constructor(containerEl?: HTMLElement) {
    this.buttonEl = typeof document === "undefined"
      ? {} as HTMLButtonElement
      : document.createElement("button");
    containerEl?.appendChild(this.buttonEl);
  }

  setButtonText(text: string): this { this.buttonEl.textContent = text; return this; }
  setCta(): this { return this; }
  setDisabled(disabled: boolean): this { this.buttonEl.disabled = disabled; return this; }
  onClick(callback: () => void | Promise<void>): this {
    this.buttonEl.addEventListener("click", () => { void callback(); });
    return this;
  }
}

export class Setting {
  constructor(public settingEl: HTMLElement) {}

  setName(value: string): this {
    this.settingEl.appendChild(this.settingEl.ownerDocument.createTextNode(value));
    return this;
  }

  setDesc(value: string): this {
    this.settingEl.appendChild(this.settingEl.ownerDocument.createTextNode(value));
    return this;
  }

  addToggle(callback: (toggle: {
    setDisabled: (disabled: boolean) => unknown;
    setValue: (checked: boolean) => unknown;
    onChange: (listener: (checked: boolean) => void) => unknown;
  }) => void): this {
    const input = this.settingEl.ownerDocument.createElement("input");
    input.type = "checkbox";
    this.settingEl.appendChild(input);
    const toggle = {
      setDisabled(disabled: boolean) { input.disabled = disabled; return toggle; },
      setValue(checked: boolean) { input.checked = checked; return toggle; },
      onChange(listener: (checked: boolean) => void) {
        input.addEventListener("change", () => listener(input.checked));
        return toggle;
      },
    };
    callback(toggle);
    return this;
  }

  addButton(callback: (button: ButtonComponent) => void): this {
    const button = new ButtonComponent();
    this.settingEl.appendChild(button.buttonEl);
    callback(button);
    return this;
  }
}
