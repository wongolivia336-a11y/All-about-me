import { useEffect, useRef } from "react";
import type { ComponentRef } from "react";
import { CameraControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { useCompactRoom } from "../interaction/useCompactRoom";
import type { HotspotId } from "../data/hotspots";
import { HOME_CAM, HOME_TARGET, hotspotById } from "../data/hotspots";
import { useCameraRoomState } from "../interaction/studyStore";

/**
 * The room is about 4.2m wide but the camera's field of view is vertical, so a
 * tall narrow window sees far less of it horizontally and the reading corner
 * falls out of shot. Pull back as the window narrows to keep the whole room
 * framed. Around 1.4 the correction stops, which covers ordinary widescreen.
 * A portrait viewport needs a wider view so the reading chair is not cut in
 * half; the cap keeps the room legible rather than shrinking it indefinitely.
 */
const pullBackFor = (aspect: number) =>
  Math.min(Math.max(1.42 / Math.max(aspect, 0.45), 1), 2.2);

/**
 * Camera choreography. The visitor can orbit a little for the pleasure of it,
 * but they never *navigate* by flying — clicking an object is what moves them.
 * Angle and distance limits keep them from ending up under the floor or
 * staring at the empty back of the room.
 */
export function CameraRig() {
  const controls = useRef<ComponentRef<typeof CameraControls>>(null);
  const { focused, lampInteracting, roomDirectoryOpen } = useCameraRoomState();
  const { width, height } = useThree((s) => s.size);
  const aspect = width / height;
  const compact = useCompactRoom();
  const previousFocus = useRef<HotspotId | null>(null);
  const previousAspect = useRef(aspect);
  const initialized = useRef(false);
  const restoring = useRef(false);
  const overview = useRef<{ position: Vector3; target: Vector3; aspect: number } | null>(null);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const debugWindow = window as Window & { __studyCameraControls?: ComponentRef<typeof CameraControls> };
    debugWindow.__studyCameraControls = controls.current ?? undefined;
    return () => { delete debugWindow.__studyCameraControls; };
  }, []);

  useEffect(() => {
    const camera = controls.current;
    if (!camera) return;
    const stopRestoring = () => { restoring.current = false; };
    camera.addEventListener("rest", stopRestoring);
    camera.addEventListener("controlstart", stopRestoring);
    return () => {
      camera.removeEventListener("rest", stopRestoring);
      camera.removeEventListener("controlstart", stopRestoring);
    };
  }, []);

  useEffect(() => {
    const camera = controls.current;
    if (!camera) return;
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wasFocused = previousFocus.current !== null;
    const resized = initialized.current && Math.abs(previousAspect.current - aspect) > 0.0001;
    const oldAspect = previousAspect.current;
    previousAspect.current = aspect;

    if (focused && !wasFocused) {
      // Reopening during the return animation should retain the original view.
      if (!restoring.current || !overview.current) {
        overview.current = {
          position: camera.getPosition(new Vector3(), false),
          target: camera.getTarget(new Vector3(), false),
          aspect: oldAspect,
        };
      }
      restoring.current = false;
    }

    if (!focused && wasFocused && overview.current) {
      const { position, target, aspect: savedAspect } = overview.current;
      const fit = pullBackFor(aspect) / pullBackFor(savedAspect);
      const adapted = position.clone().sub(target).multiplyScalar(fit).add(target);
      previousFocus.current = null;
      restoring.current = animate;
      camera.setLookAt(adapted.x, adapted.y, adapted.z, target.x, target.y, target.z, animate);
      return;
    }

    if (!focused && !wasFocused && resized) {
      // Preserve the visitor's orbit when a phone rotates instead of jumping home.
      const target = camera.getTarget(new Vector3());
      const position = camera.getPosition(new Vector3()).sub(target)
        .multiplyScalar(pullBackFor(aspect) / pullBackFor(oldAspect)).add(target);
      if (restoring.current) overview.current = { position: position.clone(), target: target.clone(), aspect };
      camera.setLookAt(position.x, position.y, position.z, target.x, target.y, target.z, animate);
      return;
    }

    const firstFrame = !initialized.current;
    previousFocus.current = focused;
    initialized.current = true;
    const spot = focused ? hotspotById(focused) : null;
    let [tx, ty, tz] = spot ? spot.target : HOME_TARGET;

    let [cx, cy, cz] = spot ? spot.cam : HOME_CAM;
    if (!spot) {
      // close-ups already frame a single object, so only the overview needs it
      const k = pullBackFor(aspect);
      cx = tx + (cx - tx) * k;
      cy = ty + (cy - ty) * k;
      cz = tz + (cz - tz) * k;
      // Portrait screens need a more oblique overview to show the left window
      // and the reading corner together. Blend into it across tablet widths.
      const portrait = Math.min(Math.max((0.85 - aspect) / 0.39, 0), 1);
      tx += 0.36 * portrait;
      tz += 0.04 * portrait;
      cx += (7.9 - cx) * portrait;
      cy += (4.25 - cy) * portrait;
      cz += (8.1 - cz) * portrait;
    } else if (spot.id === "domi" && width < 600) {
      // On phones the conversation sits below Domi, not beside her.
      // Move both ends of the camera rig to keep the same viewing angle.
      const fit = Math.max(1, .58 / Math.max(.32, aspect));
      const dx = cx - tx, dy = cy - ty, dz = cz - tz;
      tx -= .095;
      tz -= .055;
      ty -= .052;
      cx = tx + dx * fit;
      cy = ty + dy * fit;
      cz = tz + dz * fit;
    } else if (spot.id === "window") {
      // Keep the physical sill and both panes accessible in portrait.
      const stacked = width < 560 || (width <= 700 && height >= 560);
      const base = stacked ? 142 : 88;
      const top = 72;
      const fit = Math.max(1, .72 / Math.max(aspect, .28), .74 * height / Math.max(height - base - top, 120));
      // Centre the opening in the usable space between the HUD and the caption.
      const shift = (base - top) / 2 * 2.11 * fit / height;
      cy -= shift;
      ty -= shift;
      cx = tx + (cx - tx) * fit;
      cy = ty + (cy - ty) * fit;
      cz = tz + (cz - tz) * fit;
    } else if (spot.id === "laptop") {
      // On wide screens the laptop fills the reading view; on a portrait
      // phone, pull back just enough to keep the physical screen in frame.
      const fit = Math.max(1, 1.12 / Math.max(aspect, 0.45));
      cx = tx + (cx - tx) * fit;
      cy = ty + (cy - ty) * fit;
      cz = tz + (cz - tz) * fit;
    }

    camera.setLookAt(cx, cy, cz, tx, ty, tz, !firstFrame && animate);
  }, [focused, aspect, width, height]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      smoothTime={0.26}
      enabled={focused !== "window" && !lampInteracting && !roomDirectoryOpen && !(compact && focused && focused !== "laptop" && focused !== "lamp")}
      minDistance={0.32}
      maxDistance={aspect < 0.7 ? 12 : 9.5}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI / 2.08}
      minAzimuthAngle={-Math.PI / 2.4}
      maxAzimuthAngle={focused === "window" ? Math.PI / 2 : Math.PI / 2.4}
    />
  );
}
