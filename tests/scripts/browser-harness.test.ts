import { describe, expect, it, vi } from "vitest";

// @ts-expect-error The browser test transport is plain ESM.
import { ensureVisiblePage, waitForDevToolsPort, waitForFixturePage } from "../../scripts/browser-harness-runner.mjs";

const endpoint = "/devtools/browser/12345678-abcd-1234-abcd-1234567890ab";

describe("Chromium fixture visibility", () => {
  it("does not change an already visible page", async () => {
    const readVisibility = vi.fn().mockResolvedValue("visible");
    const bringToFront = vi.fn();
    await ensureVisiblePage({ readVisibility, bringToFront });
    expect(readVisibility).toHaveBeenCalledOnce();
    expect(bringToFront).not.toHaveBeenCalled();
  });

  it("activates a hidden page before allowing geometry frames", async () => {
    const readVisibility = vi.fn().mockResolvedValueOnce("hidden").mockResolvedValueOnce("visible");
    const bringToFront = vi.fn().mockResolvedValue(undefined);
    await ensureVisiblePage({ readVisibility, bringToFront });
    expect(bringToFront).toHaveBeenCalledOnce();
    expect(readVisibility).toHaveBeenCalledTimes(2);
    expect(readVisibility.mock.invocationCallOrder[0]).toBeLessThan(bringToFront.mock.invocationCallOrder[0]!);
    expect(bringToFront.mock.invocationCallOrder[0]).toBeLessThan(readVisibility.mock.invocationCallOrder[1]!);
  });

  it("refuses a page that remains hidden without replacing its frame oracle", async () => {
    const readVisibility = vi.fn().mockResolvedValue("hidden");
    const bringToFront = vi.fn().mockResolvedValue(undefined);
    await expect(ensureVisiblePage({ readVisibility, bringToFront })).rejects.toThrow("geometry checks require a visible page");
    expect(bringToFront).toHaveBeenCalledOnce();
  });

  it("preserves browser activation failures", async () => {
    const failure = new Error("browser disconnected");
    const bringToFront = vi.fn().mockRejectedValue(failure);
    await expect(ensureVisiblePage({ readVisibility: async () => "hidden", bringToFront })).rejects.toBe(failure);
  });
});

describe("Chromium debugging endpoint readiness", () => {
  it("waits through missing, empty and partially written port/endpoint content", async () => {
    const readPortFile = vi.fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("ENOENT"))
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("35")
      .mockResolvedValueOnce("35865\n")
      .mockResolvedValueOnce("35865\n/devtools/browser/12345678-abcd")
      .mockResolvedValueOnce(`35865\r\n${endpoint}`);
    const assertRunning = vi.fn();
    const wait = vi.fn<(milliseconds: number) => Promise<void>>().mockResolvedValue(undefined);
    await expect(waitForDevToolsPort({ readPortFile, assertRunning, wait })).resolves.toBe("35865");
    expect(readPortFile).toHaveBeenCalledTimes(6);
    expect(assertRunning).toHaveBeenCalledTimes(6);
    expect(wait.mock.calls).toEqual(Array.from({ length: 5 }, () => [100]));
  });

  it("rejects invalid ports and endpoint paths before accepting a ready file", async () => {
    const readPortFile = vi.fn<() => Promise<string>>()
      .mockResolvedValueOnce(`0\n${endpoint}`)
      .mockResolvedValueOnce(`65536\n${endpoint}`)
      .mockResolvedValueOnce("35865\nhttp://unrelated.example/")
      .mockResolvedValueOnce(`35865\n${endpoint}\n`);
    const wait = vi.fn<(milliseconds: number) => Promise<void>>().mockResolvedValue(undefined);
    await expect(waitForDevToolsPort({ readPortFile, assertRunning: vi.fn(), wait })).resolves.toBe("35865");
    expect(readPortFile).toHaveBeenCalledTimes(4);
    expect(wait).toHaveBeenCalledTimes(3);
  });

  it.each([[false, 120], [true, 450]] as const)("bounds endpoint polling when firstLaunch is %s", async (firstLaunch, attempts) => {
    const readPortFile = vi.fn<() => Promise<string>>().mockResolvedValue("");
    const wait = vi.fn<(milliseconds: number) => Promise<void>>().mockResolvedValue(undefined);
    await expect(waitForDevToolsPort({ readPortFile, assertRunning: vi.fn(), wait, firstLaunch }))
      .rejects.toThrow("Chromium did not start its isolated debugging endpoint");
    expect(readPortFile).toHaveBeenCalledTimes(attempts);
    expect(wait.mock.calls).toEqual(Array.from({ length: attempts }, () => [100]));
  });

  it("preserves launch errors without reading or waiting", async () => {
    const error = new Error("spawn Chromium ENOENT");
    const readPortFile = vi.fn();
    const wait = vi.fn();
    await expect(waitForDevToolsPort({ readPortFile, assertRunning: () => { throw error; }, wait }))
      .rejects.toBe(error);
    expect(readPortFile).not.toHaveBeenCalled();
    expect(wait).not.toHaveBeenCalled();
  });

  it("accepts a cold launch past the regular window only after its complete endpoint appears", async () => {
    let reads = 0;
    const readPortFile = async () => ++reads > 125 ? `35865\n${endpoint}` : "35865\n";
    const wait = vi.fn<(milliseconds: number) => Promise<void>>().mockResolvedValue(undefined);
    await expect(waitForDevToolsPort({ readPortFile, assertRunning: vi.fn(), wait, firstLaunch: true }))
      .resolves.toBe("35865");
    expect(wait).toHaveBeenCalledTimes(125);
  });

  it("stops polling when the browser exits while its endpoint is incomplete", async () => {
    const readPortFile = vi.fn<() => Promise<string>>().mockResolvedValue("35865\n");
    const assertRunning = vi.fn().mockImplementationOnce(() => undefined)
      .mockImplementation(() => { throw new Error("Chromium exited before opening CDP. launch diagnostics"); });
    const wait = vi.fn<(milliseconds: number) => Promise<void>>().mockResolvedValue(undefined);
    await expect(waitForDevToolsPort({ readPortFile, assertRunning, wait }))
      .rejects.toThrow("Chromium exited before opening CDP. launch diagnostics");
    expect(readPortFile).toHaveBeenCalledTimes(1);
    expect(wait).toHaveBeenCalledTimes(1);
  });
});

describe("Chromium fixture page discovery", () => {
  const page = { type: "page", url: "about:blank", webSocketDebuggerUrl: "ws://127.0.0.1/devtools/page/test" };

  it("waits through a refused connection and an initial list without the fixture page", async () => {
    const listPages = vi.fn().mockRejectedValueOnce(new Error("ECONNREFUSED"))
      .mockResolvedValueOnce([{ ...page, type: "worker" }]).mockResolvedValueOnce([page]);
    const wait = vi.fn().mockResolvedValue(undefined);
    await expect(waitForFixturePage({ listPages, assertRunning: vi.fn(), wait })).resolves.toBe(page);
    expect(wait).toHaveBeenCalledTimes(2);
  });

  it("retains the last startup error at the deadline", async () => {
    const listPages = vi.fn().mockRejectedValue(Object.assign(new TypeError("fetch failed"), { cause: new Error("ECONNREFUSED") }));
    await expect(waitForFixturePage({ listPages, assertRunning: vi.fn(), timeoutMs: 0 })).rejects.toThrow(/ECONNREFUSED/u);
  });

  it("stops polling if the browser exits", async () => {
    const listPages = vi.fn();
    const assertRunning = () => { throw new Error("Browser exited"); };
    await expect(waitForFixturePage({ listPages, assertRunning })).rejects.toThrow("Browser exited");
    expect(listPages).not.toHaveBeenCalled();
  });
});
