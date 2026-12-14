import { cloverType, inkBrush, inks } from "../inkType";

export interface FourHeartsEngine {
  setProgress: (progress: number | null) => void;
  burst: () => void;
  destroy: () => void;
}

/** The print is visible from frame one. Only the caller owns the loading clock. */
export function createFourHeartsEngine(
  canvas: HTMLCanvasElement,
  options: { reducedMotion?: boolean } = {},
): FourHeartsEngine {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  const reduced = options.reducedMotion;
  let width = 0, height = 0, size = 0, ratio = 0;
  let type: ReturnType<typeof cloverType>;
  let progress: number | null = null;
  const start = performance.now();
  let lastFrame = start, burstAt = -Infinity, frame = 0;
  const schedule = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(draw); };
  const brush = reduced ? null : inkBrush(canvas, schedule);

  const draw = (now: number) => {
    frame = 0;
    if (!type || document.hidden) return;
    const ease = 1 - Math.exp(-Math.min(50, now - lastFrame) * .017);
    lastFrame = now;
    const press = reduced ? 1 : Math.min(1, (now - start) / 740);
    const pulse = Math.min(1, (now - burstAt) / 760);
    const twist = Math.sin(pulse * Math.PI) * (1 - pulse);
    let moving = press < 1 || pulse < 1;
    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = type.font;
    for (const mark of type.marks) {
      // A single pass of ink, then let the sheet rest while resources finish.
      const lift = Math.max(0, mark.y + .5 - press);
      const x = width / 2 + size * (mark.x - mark.y * twist * .36);
      const y = height / 2 + size * (mark.y + mark.x * twist * .36 - lift * mark.tone * .058);
      if (brush?.disturb(mark, x, y, size * .32, ease)) moving = true;
      const printed = progress === null || mark.y + .5 <= progress;
      ctx.globalAlpha = (.64 + .34 * mark.tone) * (printed ? 1 : .4) * (1 - lift * .6);
      ctx.fillStyle = inks[mark.leaf];
      ctx.fillText(mark.glyph, x + mark.dx, y + mark.dy);
    }
    ctx.globalAlpha = 1;
    if (moving) schedule();
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (rect.width === width && rect.height === height && dpr === ratio) return;
    width = rect.width;
    height = rect.height;
    ratio = dpr;
    if (!(width && height)) return;
    size = Math.min(width * .83, height * .85, 460);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    type = cloverType(size);
    schedule();
  };
  const burst = () => {
    if (reduced) return;
    burstAt = performance.now();
    schedule();
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener("pointerdown", burst);
  document.addEventListener("visibilitychange", schedule);
  resize();

  return {
    setProgress(value) {
      progress = value === null ? null : Math.min(1, Math.max(0, value));
      schedule();
    },
    burst,
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      brush?.destroy();
      canvas.removeEventListener("pointerdown", burst);
      document.removeEventListener("visibilitychange", schedule);
    },
  };
}
