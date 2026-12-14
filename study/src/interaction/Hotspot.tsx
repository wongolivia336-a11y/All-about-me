import { useState } from "react";
import type { ReactNode } from "react";
import { roomInk } from "../ui/roomInk";
import { Html, useCursor } from "@react-three/drei";
import type { HotspotId } from "../data/hotspots";
import { hotspotById } from "../data/hotspots";
import { useFocusedRoom, useRoomDirectory } from "./studyStore";
import { hotspotText, useLanguage } from "../i18n";

interface Props {
  id: HotspotId;
  children: ReactNode;
  /** where the floating label sits, in the hotspot's local space */
  labelAt?: [number, number, number];
  /**
   * Runs *alongside* the default behaviour rather than replacing it, for
   * objects that react to being touched as well as opening. The cat both
   * startles and opens her panel.
   */
  onActivate?: () => void;
}

/**
 * Wraps a cluster of geometry and turns it into a clickable object.
 * Click pushes the camera in; clicking the focused object again pulls back out.
 * The label only shows in the overview — once you are pushed in, it would just
 * be in the way.
 */
export function Hotspot({
  id,
  children,
  labelAt = [0, 0.16, 0],
  onActivate,
}: Props) {
  const [hovered, setHovered] = useState(false);
  const { language } = useLanguage();
  const { focused, focus } = useFocusedRoom();
  useCursor(hovered);

  const spot = hotspotById(id);
  const localizedSpot = hotspotText(id, language, spot);
  const isFocused = focused === id;
  const { open } = useRoomDirectory();
  const [discovered, setDiscovered] = useState(false);
  const invitation = id === "laptop" && !discovered && !focused && !open;
  const showLabel = hovered && !focused && !invitation && !open;

  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(e.pointerType !== "touch");
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (id === "laptop") setDiscovered(true);
        onActivate?.();
        focus(isFocused ? null : id);
      }}
    >
      {children}

      {invitation && (
        <Html position={labelAt} wrapperClass="room-invite-anchor" zIndexRange={[9, 8]}>
          <button type="button" className="mac-invitation" data-pointed={hovered || undefined}
            onClick={(event) => {
              event.stopPropagation();
              setDiscovered(true);
              focus("laptop");
            }}>
            {language === "zh" ? "打开我的作品" : "Open my work"}
            <svg viewBox="0 0 45 34" aria-hidden="true">
              <path d="M3 3q5 24 38 25m-9-10 9 10-13 3" />
            </svg>
          </button>
        </Html>
      )}
      {showLabel && (
        <Html position={labelAt} center wrapperClass="room-label-anchor" zIndexRange={[11, 10]}>
          <div className="hotspot-label" style={roomInk(id)}>
            <span className="hotspot-label__title">{localizedSpot.label}</span>
            <span className="hotspot-label__blurb">{localizedSpot.blurb}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
