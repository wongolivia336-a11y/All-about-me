import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useLanguage } from "../i18n";
import { createFourHeartsEngine } from "./loading/fourHeartsEngine";

interface RoomRevealSurfaceProps {
  children: ReactNode;
  progress: number;
  interactive: boolean;
  sceneReady: boolean;
  waiting: boolean;
  loadProgress: number | null;
  lightOrigin: string;
  onWorks: () => void;
  onCancel: () => void;
}

/** The same ASCII clover used by the opening loader, shown only while work remains. */
function RoomWaitingLight({ active, progress, onCancel, onWorks }: { active: boolean; progress: number | null; onCancel: () => void; onWorks: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { copy, language } = useLanguage();

  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const engine = createFourHeartsEngine(canvasRef.current, {
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    return () => engine.destroy();
  }, [active]);

  return (
    <div className="room-wait" data-active={active} aria-hidden={!active} inert={!active}>
      <div className="room-wait__art"><canvas ref={canvasRef} aria-hidden="true" /></div>
      <p className="room-wait__status" role="status">{copy.loadingRoom}{progress === null ? "" : ` · ${Math.round(progress * 100)}%`}</p>
      <div className="room-wait__actions">
        <button type="button" className="room-wait__work" onClick={onWorks}>{language === "zh" ? "直接看作品" : "View work"} ↗</button>
        <button type="button" className="room-wait__back" onClick={onCancel}>{copy.returnToIndex}</button>
      </div>
    </div>
  );
}

export function RoomRevealSurface({ children, progress, interactive, sceneReady, waiting, loadProgress, onCancel, onWorks, lightOrigin }: RoomRevealSurfaceProps) {
  const light = Math.sin(Math.PI * progress);
  return (
    <div
      className="room-reveal-surface"
      data-reveal-progress={progress.toFixed(3)}
      data-reveal-interactive={interactive ? "true" : "false"}
      data-scene-ready={sceneReady ? "true" : "false"}
      aria-hidden={!interactive && !waiting}
      style={{
        clipPath: progress < 1 ? "circle(" + (progress * 144) + "vmax at " + lightOrigin + ")" : undefined,
        "--room-origin": lightOrigin,
        pointerEvents: interactive || waiting ? "auto" : "none",
        "--room-light-strength": light * 0.88,
        "--room-light-scale": 0.72 + progress * 0.28,
      } as CSSProperties}
    >
      {children}
      <RoomWaitingLight active={waiting} progress={loadProgress} onCancel={onCancel} onWorks={onWorks} />
    </div>
  );
}
