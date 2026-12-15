import { useSyncExternalStore } from "react";
import type { HotspotId } from "../data/hotspots";
import {
  DEFAULT_LAMP_BRIGHTNESS,
  clampLampBrightness,
  effectiveLampBrightness,
} from "./lampControl";

/**
 * Shared state for the room.
 *
 * Deliberately NOT React context: <Canvas> mounts its own reconciler root, so
 * context from the DOM tree does not reach components inside the scene. An
 * external store is read identically from both sides.
 */
interface StudyState {
  /** which object the camera is pushed into, if any */
  focused: HotspotId | null;
  /** the room's object index is open and should hold the camera still */
  roomDirectoryOpen: boolean;
  /** ambient time of day; this never follows a local task-light action */
  isNight: boolean;
  /** physical switch state; never inferred from a brightness adjustment */
  lampPower: boolean;
  /** increments for every explicit power press, including the accessible HUD */
  lampPowerRevision: number;
  /** 0..1 dimmer position, retained even while the lamp is powered off */
  lampBrightness: number;
  /** the level restored when a physical press turns power back on */
  lastNonZeroLampBrightness: number;
  /** prevents CameraControls from competing with an active dial gesture */
  lampInteracting: boolean;
  /** the speaker. Browsers block autoplay, so this only ever starts on a click */
  musicPlaying: boolean;
  /** Actual playback drives the turntable and the 3D speaker light. */
  speakerSource: "loop" | "video" | null;
  /** set when playback was refused — usually because no audio file is present */
  musicUnavailable: boolean;
  /** disables the quiet mechanical audio and vibration feedback globally */
  tactileMuted: boolean;
  /** 0..1, shared by the speaker and by the cat */
  volume: number;
}

let state: StudyState = {
  focused: null,
  roomDirectoryOpen: false,
  isNight: initialNightMode(),
  lampPower: false,
  lampPowerRevision: 0,
  lampBrightness: DEFAULT_LAMP_BRIGHTNESS,
  lastNonZeroLampBrightness: DEFAULT_LAMP_BRIGHTNESS,
  lampInteracting: false,
  musicPlaying: false,
  speakerSource: null,
  musicUnavailable: false,
  tactileMuted: (() => { try { return window.localStorage.getItem("four-hearts-quiet") === "1"; } catch { return false; } })(),
  volume: 0.6,
};
const listeners = new Set<() => void>();

function setState(patch: Partial<StudyState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => state;
const useStudyValue = <T,>(read: () => T) =>
  useSyncExternalStore(subscribe, read, read);
function initialNightMode() {
  if (typeof window === "undefined") return false;
  const hour = new Date().getHours();
  return hour < 7 || hour >= 18;
}

export const focus = (id: HotspotId | null) => setState({ focused: id });
export const setRoomDirectoryOpen = (open: boolean) => {
  if (state.roomDirectoryOpen !== open) setState({ roomDirectoryOpen: open });
};
export const setNightMode = (isNight: boolean) => {
  if (state.isNight !== isNight) setState({ isNight });
};

export const setLampBrightness = (value: number) => {
  const lampBrightness = clampLampBrightness(value);

  setState({
    lampBrightness,
    ...(lampBrightness > 0.01
      ? { lastNonZeroLampBrightness: lampBrightness }
      : {}),
  });
};

export const toggleLampPower = () => {
  if (state.lampPower) {
    setState({ lampPower: false, lampPowerRevision: state.lampPowerRevision + 1 });
    return;
  }

  const restoredBrightness =
    state.lampBrightness > 0.01
      ? state.lampBrightness
      : state.lastNonZeroLampBrightness || DEFAULT_LAMP_BRIGHTNESS;

  setState({
    lampPower: true,
    lampPowerRevision: state.lampPowerRevision + 1,
    lampBrightness: restoredBrightness,
    lastNonZeroLampBrightness: restoredBrightness,
  });
};

export const setLampInteracting = (lampInteracting: boolean) => {
  if (state.lampInteracting !== lampInteracting) setState({ lampInteracting });
};

export const setMusicPlaying = (playing: boolean) =>
  setState({ musicPlaying: playing, ...(playing ? { musicUnavailable: false } : {}) });

export const reportMusicUnavailable = () =>
  setState({ musicPlaying: false, musicUnavailable: true });

export const setTactileMuted = (tactileMuted: boolean) => {
  setState({ tactileMuted });
  try { window.localStorage.setItem("four-hearts-quiet", tactileMuted ? "1" : "0"); } catch { /* This visit only. */ }
};
export function useTactilePreference() {
  return { muted: useStudyValue(() => state.tactileMuted), setMuted: setTactileMuted };
}
export const currentTactileMuted = () => state.tactileMuted;

export const setVolume = (volume: number) =>
  setState({ volume: clampLampBrightness(volume) });

/** Read without subscribing — for one-off sounds fired from an event handler. */
export const currentVolume = () => state.volume;
/** Read during `useFrame` without subscribing a whole scene component. */
export const currentEffectiveLampBrightness = () =>
  effectiveLampBrightness(state.lampPower, state.lampBrightness);

export function useLampControls() {
  const lampPower = useStudyValue(() => state.lampPower);
  const lampPowerRevision = useStudyValue(() => state.lampPowerRevision);
  const lampBrightness = useStudyValue(() => state.lampBrightness);
  return {
    lampPower,
    lampPowerRevision,
    lampBrightness,
    setLampBrightness,
    toggleLampPower,
    setLampInteracting,
  };
}

export function useFocusedRoom() {
  const focused = useStudyValue(() => state.focused);
  return { focused, focus };
}

export function useCameraRoomState() {
  const focused = useStudyValue(() => state.focused);
  const lampInteracting = useStudyValue(() => state.lampInteracting);
  const roomDirectoryOpen = useStudyValue(() => state.roomDirectoryOpen);
  return { focused, lampInteracting, roomDirectoryOpen };
}

export function useRoomDirectory() {
  const open = useStudyValue(() => state.roomDirectoryOpen);
  return { open, setOpen: setRoomDirectoryOpen };
}

export function usePostFXLighting() {
  const isNight = useStudyValue(() => state.isNight);
  const effectiveBrightness = useStudyValue(currentEffectiveLampBrightness);
  return { isNight, effectiveBrightness };
}

export function setSpeakerPlaying(source: NonNullable<StudyState["speakerSource"]>, playing: boolean) {
  // A late pause from an old track must not extinguish the new one's light.
  if (playing && state.speakerSource !== source) setState({ speakerSource: source });
  if (!playing && state.speakerSource === source) setState({ speakerSource: null });
}

export const useSpeakerSource = () => useStudyValue(() => state.speakerSource);

export function useMusicState() {
  const musicPlaying = useStudyValue(() => state.musicPlaying);
  const musicUnavailable = useStudyValue(() => state.musicUnavailable);
  const volume = useStudyValue(() => state.volume);
  return {
    musicPlaying,
    musicUnavailable,
    volume,
    setMusicPlaying,
    setVolume,
  };
}

export function useStudy() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return {
    ...snapshot,
    focus,
    setNightMode,
    setLampBrightness,
    toggleLampPower,
    setLampInteracting,
    setMusicPlaying,
    setVolume,
    setTactileMuted,
    effectiveLampBrightness: effectiveLampBrightness(snapshot.lampPower, snapshot.lampBrightness),
  };
}
