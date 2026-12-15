import { cloverType, inkBrush, inks } from "../inkType";

export interface FourHeartsEngine {
  setProgress: (progress: number | null) => void;
  setLoading: (loading: boolean) => void;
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

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = options.reducedMotion ?? motion.matches;
  let loading = true;
  let width = 0, height = 0, size = 0, ratio = 0;
  let type: ReturnType<typeof cloverType>;
  let progress: number | null = null;
  let lastFrame = performance.now(), frame = 0;
  let elapsed = 0, extraTurn = 0, impulse = 0;
  const schedule = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(draw); };
  let brush = reduced ? null : inkBrush(canvas, schedule);

  const draw = (now: number) => {
    frame = 0;
    if (!type || document.hidden) return;
    // Move the typeset points around the centre, keeping every letter upright.
    // Ease through each quarter turn without ever holding up the reveal.
    const spinning = loading && !reduced;
    const dt = Math.min(80, Math.max(0, now - lastFrame));
    lastFrame = now;
    if (spinning) {
      elapsed += dt;
      const step = impulse * (1 - Math.exp(-dt / 175));
      extraTurn += step;
      impulse -= step;
    }
    const phase = elapsed * Math.PI * 2 / 4800;
    const angle = reduced ? 0 : phase - .075 * Math.sin(4 * phase) + extraTurn;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const ease = 1 - Math.exp(-dt * .017);
    const press = spinning ? Math.min(1, elapsed / 520) : 1;
    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = type.font;
    for (const mark of type.marks) {
      const row = mark.x * sin + mark.y * cos;
      const lift = Math.max(0, row + .5 - press);
      const x = width / 2 + size * (mark.x * cos - mark.y * sin);
      const y = height / 2 + size * (row - lift * mark.tone * .045);
      if (spinning) brush?.disturb(mark, x, y, size * .32, ease);
      else mark.dx = mark.dy = 0;
      const printed = progress === null || row + .5 <= progress;
      ctx.globalAlpha = (.72 + .28 * mark.tone) * (printed ? 1 : .7) * (1 - lift * .45);
      if (mark.dx || mark.dy) brush?.catchLight(mark, x, y, ctx.globalAlpha);
      ctx.fillStyle = inks[mark.leaf];
      ctx.fillText(mark.glyph, x + mark.dx, y + mark.dy);
    }
    ctx.globalAlpha = 1;
    brush?.expose(ctx, size * .32);
    if (spinning) schedule();
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (rect.width === width && rect.height === height && dpr === ratio) return;
    width = rect.width;
    height = rect.height;
    ratio = dpr;
    if (!(width && height)) return;
    // Reserve the diagonal sweep of the outer lobes on the small CRT.
    size = Math.min(width * .83, height * .82, 460);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    type = cloverType(size);
    // The small screen needs a sliver of paper between moving leaves.
    // Keep the original outer diameter as the inner edges separate.
    for (const mark of type.marks) {
      mark.x = .95 * mark.x + .019 * Math.sign(mark.x);
      mark.y = .95 * mark.y + .019 * Math.sign(mark.y);
    }
    schedule();
  };
  const burst = () => {
    if (reduced || !loading) return;
    impulse = Math.min(Math.PI, impulse + Math.PI / 2);
    schedule();
  };
  const visibilityChanged = () => {
    lastFrame = performance.now();
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  };
  const motionChanged = () => {
    reduced = motion.matches;
    brush?.destroy();
    brush = reduced ? null : inkBrush(canvas, schedule);
    elapsed = extraTurn = impulse = 0;
    schedule();
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener("pointerdown", burst);
  document.addEventListener("visibilitychange", visibilityChanged);
  motion.addEventListener?.("change", motionChanged);
  resize();

  return {
    setLoading(value) {
      if (loading === value) return;
      loading = value;
      lastFrame = performance.now();
      schedule();
    },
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
      document.removeEventListener("visibilitychange", visibilityChanged);
      motion.removeEventListener?.("change", motionChanged);
    },
  };
}
