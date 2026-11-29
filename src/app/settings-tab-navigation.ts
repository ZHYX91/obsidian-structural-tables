export function moveSettingsTabIndex(
  currentIndex: number,
  event: Pick<KeyboardEvent, "key" | "defaultPrevented" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey">,
  count: number,
  direction: "ltr" | "rtl",
): number | null {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;
  const { key } = event;
  if (count <= 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const forwardKey = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
  const backwardKey = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
  if (key === forwardKey) return (currentIndex + 1) % count;
  if (key === backwardKey) return (currentIndex - 1 + count) % count;
  return null;
}
