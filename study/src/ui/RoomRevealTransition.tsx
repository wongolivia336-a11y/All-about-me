import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useLanguage } from "../i18n";
import { createFourHeartsEngine, type FourHeartsEngine } from "./loading/fourHeartsEngine";
import { MacFiles } from "./MacFiles";
import { PaperMac } from "./PaperMac";

const trouble = {
  graphics: { zh: "浏览器没能启动 3D，作品还在这台电脑里。", en: "3D couldn’t start in this browser. The files are still here." },
  module: { zh: "房间没能下载好，先在这里翻翻作品吧。", en: "The room couldn’t download. You can still browse the files." },
  scene: { zh: "房间没能画出来，作品还在这台电脑里。", en: "The room couldn’t open. The files are still here." },
};
export type RoomFailure = keyof typeof trouble;

interface RoomRevealSurfaceProps {
  children: ReactNode;
  progress: number;
  interactive: boolean;
  sceneReady: boolean;
  waiting: boolean;
  loadProgress: number | null;
  failure: RoomFailure | null;
  lightOrigin: string;
  onWorks: () => void;
  onCancel: () => void;
  onRetry: () => void;
}

type WaitProps = Omit<RoomRevealSurfaceProps, "children" | "progress" | "interactive" | "lightOrigin">;

/** Keep one paper computer on the desk while the actual scene starts.
 * If 3D fails, it becomes a working copy of the Mac's file browser. */
function RoomWaitingLight({ waiting, sceneReady, loadProgress, failure, onCancel, onWorks, onRetry }: WaitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<FourHeartsEngine | null>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const { copy, language } = useLanguage();
  const zh = language === "zh";
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!waiting || !canvas || !canvas.getContext("2d")) return;
    const print = createFourHeartsEngine(canvas, {
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    engine.current = print;
    return () => { print.destroy(); engine.current = null; };
  }, [waiting]);
  useEffect(() => {
    engine.current?.setLoading(!failure && !sceneReady);
    engine.current?.setProgress(failure || sceneReady ? 1 : loadProgress);
  }, [failure, sceneReady, loadProgress, waiting]);

  useEffect(() => {
    if (!waiting || failure) return;
    // A slow network isn't a failed scene. Keep listening for its first frame.
    const timer = window.setTimeout(() => setSlow(true), 6500);
    return () => window.clearTimeout(timer);
  }, [waiting, failure]);

  useEffect(() => {
    if (waiting && failure) status.current?.focus({ preventScroll: true });
  }, [failure, waiting]);

  const progress = sceneReady ? 100 : loadProgress == null ? undefined
    : Math.round(Math.min(1, Math.max(0, loadProgress)) * 100);
  const label = failure ? trouble[failure][language]
    : slow ? (zh ? "房间还在加载，可以先看作品。" : "Still loading. You can browse the work in the meantime.")
    : zh ? "正在打开房间" : "Opening the room";
  return (
    <div className="room-wait" data-active={waiting} data-offline={failure ? "true" : undefined} aria-hidden={!waiting} inert={!waiting}>
      <div className="room-wait__top">
        <strong>FOUR HEARTS<span>.</span></strong>
        <button type="button" onClick={onCancel}>← {copy.returnToIndex}</button>
      </div>
      <div className="room-wait__desk">
        <div className="room-wait__art">
          <PaperMac />
          <canvas ref={canvasRef} aria-hidden="true" />
          {failure && <MacFiles paper />}
        </div>
        <div className={failure ? "room-loading-error" : "room-wait__caption"}>
          <p className="room-wait__status" ref={status} tabIndex={-1} role={failure ? "alert" : "status"}>{label}</p>
          <div className="room-wait__actions">
            <button type="button" className="room-wait__work" onClick={onWorks}>{zh ? "直接看作品" : "View work"} ↗</button>
            {failure && <button type="button" onClick={() => { setSlow(false); onRetry(); }}>{zh ? "重试 3D" : "Retry 3D"} ↻</button>}
          </div>
        </div>
      </div>
      {waiting && !failure && (
        <div className="room-wait__track" role="progressbar" aria-label={copy.loaderProgress}
          aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <svg width="144" height="22" aria-hidden="true">
            <path d="M8 4 Q72 24 136 4" fill="none" stroke="#b9bda9" strokeLinecap="round" strokeWidth="2" />
          </svg>
          <span className="room-wait__marble" style={progress == null ? undefined : { offsetDistance: progress + "%" }} />
        </div>
      )}
    </div>
  );
}

export function RoomRevealSurface({ children, progress, interactive, lightOrigin, ...wait }: RoomRevealSurfaceProps) {
  const light = wait.failure ? 0 : Math.sin(Math.PI * progress);
  return (
    <div
      className="room-reveal-surface"
      data-reveal-progress={progress.toFixed(3)}
      data-reveal-interactive={interactive ? "true" : "false"}
      data-scene-ready={wait.sceneReady ? "true" : "false"}
      aria-hidden={!interactive && !wait.waiting}
      style={{
        clipPath: progress < 1 && !wait.failure ? "circle(" + (progress * 144) + "vmax at " + lightOrigin + ")" : undefined,
        "--room-origin": lightOrigin,
        pointerEvents: interactive || wait.waiting ? "auto" : "none",
        "--room-light-strength": light * 0.88,
        "--room-light-scale": 0.72 + progress * 0.28,
      } as CSSProperties}
    >
      {children}
      <RoomWaitingLight {...wait} />
    </div>
  );
}
