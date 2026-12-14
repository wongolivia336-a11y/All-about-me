import { useEffect, useState } from "react";
import { phoneApps } from "../data/links";
import { useMusicState } from "../interaction/studyStore";
import { useLanguage } from "../i18n";
import { RoomSheet } from "./Panel";

/**
 * The speaker.
 *
 * Browsers block audio that starts without a user gesture, so playback only
 * ever begins from this button — which suits the room, where nothing happens
 * until you touch an object.
 */
export function MusicPanel() {
  const { copy } = useLanguage();
  const { musicPlaying, musicUnavailable, setMusicPlaying, volume, setVolume } =
    useMusicState();
  const netease = phoneApps.find((a) => a.id === "netease");
  const [audioState, setAudioState] = useState<"checking" | "available" | "missing" | "unknown">("checking");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/audio/now-playing.mp3", { method: "HEAD", signal: controller.signal })
      .then((response) => {
        if (response.status === 404 || response.status === 410) return setAudioState("missing");
        if (!response.ok) return setAudioState("unknown");
        // Development and SPA hosts can return the HTML shell for a missing file.
        setAudioState(response.headers.get("content-type")?.includes("text/html") ? "missing" : "available");
      })
      .catch(() => { if (!controller.signal.aborted) setAudioState("unknown"); });
    return () => controller.abort();
  }, []);
  const audioUnavailable = audioState === "missing" || musicUnavailable;

  return (
    <RoomSheet kicker={copy.musicKicker} title={copy.musicTitle} description={copy.musicBody}>

      <button
        className="panel__cta panel__cta--button"
        disabled={!musicPlaying && (audioState === "checking" || audioUnavailable)}
        aria-busy={audioState === "checking" || undefined}
        onClick={() => setMusicPlaying(!musicPlaying)}
      >
        {musicPlaying ? copy.pause : copy.play}
      </button>

      {/* the cat's meow rides the same setting, so one control covers the room */}
      <label className="volume">
        <span className="volume__label">{copy.volume}</span>
        <input
          className="volume__slider"
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(volume * 100)}
          onChange={(e) => setVolume(Number(e.target.value) / 100)}
          aria-label={copy.volume}
        />
        <span className="volume__value">{Math.round(volume * 100)}</span>
      </label>

      {audioUnavailable && (
        <p className="panel__note" role="status">{copy.audioMissing}</p>
      )}

      {netease?.href ? (
        <a className="panel__note-link" href={netease.href} target="_blank" rel="noreferrer">
          {copy.openPlaylist}
        </a>
      ) : null}
    </RoomSheet>
  );
}
