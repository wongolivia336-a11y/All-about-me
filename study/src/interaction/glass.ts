import { useSyncExternalStore } from "react";

// The original glass-aha chapters, shared by the 3D glass and the room HUD.
export const glassScenes = [
  { zh: "等雨停", en: "After the Rain", line: { zh: "原来，雨已经停了。", en: "It stopped raining after all." } },
  { zh: "没寄出的信", en: "The Unsent Letter", line: { zh: "有些话只需要被写下。", en: "Some things just need to be written down." } },
  { zh: "末班车的窗", en: "The Last Train", line: { zh: "那盏灯，已经在身后了。", en: "That light is already behind us." } },
] as const;

let state = { scene: 0, clear: false };
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
const read = () => state;

export const useGlass = () => useSyncExternalStore(subscribe, read, read);

export function selectGlassScene(index: number) {
  const count = glassScenes.length;
  state = { scene: ((index % count) + count) % count, clear: false };
  listeners.forEach(fn => fn());
}

export function toggleGlass() {
  state = { ...state, clear: !state.clear };
  listeners.forEach(fn => fn());
}
