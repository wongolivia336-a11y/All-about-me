import type { CSSProperties } from "react";
import { HEART_PETAL } from "../data/heartPalette";
import type { HotspotId } from "../data/hotspots";

// A paper label and its entry in the room directory always use the same ink.
const [sage, rose, blue, ochre] = HEART_PETAL;
const objectInk: Record<HotspotId, string> = {
  laptop: sage, phone: sage, portfolio: sage,
  shelf: rose, board: rose, sketchbook: rose,
  window: blue, camera: blue, materials: blue, whiteboard: blue,
  marshall: ochre, posters: ochre, domi: ochre, lamp: ochre,
};

export function roomInk(id: HotspotId) {
  return { "--object-ink": objectInk[id] } as CSSProperties;
}
