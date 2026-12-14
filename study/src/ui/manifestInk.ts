import { cloverType, inkBrush, inks, type TypeMark } from "./inkType";
import "./ManifestInk.css";

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Target = { x: number; y: number; opacity: number; stroke?: number };

// One glyph per ink cell, independent of installed fonts and canvas readback.
const question = [
  "#####    #####    #####",
  "#####   #######   #####",
  "##     ##     ##     ##",
  "##     ##     ##     ##",
  "##            ##     ##",
  "##           ###     ##",
  "##          ###      ##",
  "##         ###       ##",
  "##        ###        ##",
  "##        ##         ##",
  "##                   ##",
  "##        ##         ##",
  "##        ##         ##",
  "#####             #####",
  "#####             #####",
].flatMap((line, y) => Array.from(line).flatMap((cell, x) => cell === "#" ? [{ x: x - 11, y: y - 7 }] : []));

export function mountManifestInk(
  root: HTMLElement, section: HTMLElement, sticky: HTMLElement,
  canvas: HTMLCanvasElement, onChapter: (chapter: number) => void,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const copy = sticky.querySelector<HTMLElement>(".cine-shot.s2")!;
  let width = 0, height = 0, top = 0;
  let cx = 0, cy = 0, artW = 0, artH = 0, size = 0;
  let ox = 0, oy = 0, gapX = 0, gapY = 0;
  let frame = 0, last = 0, chapter = -1, pose = -1;
  let dirty = true, compact = false, type: ReturnType<typeof cloverType>;
  const poses: Target[][] = [];
  const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
  const brush = inkBrush(sticky, schedule);

  const resize = () => {
    dirty = false;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    top = parseFloat(getComputedStyle(sticky).top) || 0;
    compact = window.matchMedia("(max-width:740px) and (min-height:491px)").matches;
    // The apparatus is full bleed. Only the ordinary illustrations use a column.
    cx = width * (compact ? .5 : .742);
    cy = height * (compact ? .313 : .5);
    artW = width * (compact ? .9 : .435);
    artH = Math.min(height * (compact ? .36 : .69), artW * 1.15);
    size = Math.min(artW, artH) * .95;
    ox = width / 2;
    oy = root.clientHeight / 2 - top;
    gapX = copy.offsetWidth / 2;
    gapY = copy.offsetHeight / 2;
    // Keep short landscape viewports' controls clear without shifting the origin.
    const copyY = Math.max(oy, Math.min(height * .52, gapY + 52));
    sticky.style.setProperty("--reread-y", copyY + "px");
    gapY += copyY - oy;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineCap = "round";
    type = cloverType(size);
    ctx.font = type.font;
    poses.length = 0;
  };

  const target = (scene: number, mark: TypeMark, i: number): Target => {
    const n = type.marks.length, t = i / n;
    const { tone, leaf } = mark;
    const opacity = .58 + .39 * tone;
    const cols = Math.round(Math.sqrt(n * artW / artH));
    const u = (i % cols + .5) / cols - .5;
    const v = (Math.floor(i / cols) + .5) / Math.ceil(n / cols) - .5;
    switch (scene) {
      case 0: { // Lines of type rolling over a fold in the sheet.
        const fold = .185 * Math.cos(5.9 * u + 1.35 + v * .37);
        return {
          x: cx + u * artW, y: cy + artH * (fold + .5 * v),
          opacity: Math.floor(i / cols) % 2 ? opacity : 0,
        };
      }
      case 1: { // The missing lines leave the outline of four petals.
        const hole = Math.hypot(Math.abs(artW * u) / size - .135, Math.abs(v) - .135);
        return { x: cx + u * artW, y: cy + v * artH, opacity: opacity * smooth((hole - .125) / .068) };
      }
      case 2: { // Type and longer engraved strokes radiate from the viewport centre.
        const rays = Math.min(compact ? 48 : 76, Math.floor(n / 3));
        const index = Math.floor(t * rays * 3), ray = index % rays;
        const rank = Math.floor(index / rays);
        const angle = (ray + Math.sin(ray * 47) * .14) * 2 * Math.PI / rays;
        const dx = Math.cos(angle), dy = Math.sin(angle);
        const safe = Math.min(height * .22, 86);
        const edge = Math.min((ox - 14) / Math.abs(dx), ((dy > 0 ? height - oy : oy) - safe) / Math.abs(dy));
        const start = (Math.abs(dx / (gapX + 22)) ** 3 + Math.abs(dy / (gapY + 22)) ** 3) ** (-1 / 3);
        const reach = Math.max(0, edge - start);
        const shift = .19 + .37 * (.5 + .5 * Math.sin(ray * 13.37));
        const span = Math.min(112, reach * (.22 + .18 * Math.cos(ray * 5.5) ** 2));
        const base = start + reach * shift;
        const r = rank === 0 ? base : rank === 1 ? base - 17 : base + span + 17;
        const first = index !== Math.floor((i - 1) * rays * 3 / n);
        const visible = first && r > start && r < edge && (rank !== 2 || ray % 2 === 1);
        return {
          x: ox + r * dx, y: oy + r * dy,
          stroke: rank === 0 ? span : 0,
          opacity: visible ? opacity * smooth(reach / 68) : 0,
        };
      }
      case 3: { // A small check held inside the typeset rings.
        if (t < .16) {
          const f = t / .16;
          return {
            x: cx + size * (.28 * f - .14),
            y: cy + size * (.093 - Math.abs(f - .36) * .33),
            opacity: i % Math.max(1, Math.round(n / 64)) ? 0 : opacity,
          };
        }
        const a = i * 2.39996323, r = .55 + leaf * .145;
        return {
          x: cx + Math.cos(a) * artW * r * .47,
          y: cy + Math.sin(a) * size * r * .32,
          opacity: i % 2 ? opacity : 0,
        };
      }
      case 4: {
        const point = question[i % question.length];
        const space = Math.min(artW / 25, artH / 17);
        return {
          x: cx + point.x * space, y: cy + point.y * space,
          opacity: i < question.length ? opacity : 0,
        };
      }
      case 5: {
        const ripple = .15 * Math.sin(u * 7 + v * .3);
        return { x: cx + artW * u, y: cy + artH * (.73 * v + ripple), opacity: opacity * (.76 + v * .4) };
      }
      default:
        return { x: cx + mark.x * size, y: cy + mark.y * size, opacity };
    }
  };

  const draw = (now: number) => {
    frame = 0;
    const bounds = section.getBoundingClientRect();
    if (bounds.top >= root.clientHeight || bounds.bottom <= 0) return;
    if (dirty) resize();
    if (!width || !height) return;
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    const progress = (top + root.getBoundingClientRect().top - bounds.top) / Math.max(1, section.offsetHeight - sticky.offsetHeight);
    const goal = clamp((progress - .025) / .87) * 6;
    pose = pose === -1 || Math.abs(goal - pose) < .001 ? goal : lerp(pose, goal, 1 - Math.exp(-20 * dt));
    const a = Math.floor(pose), b = Math.min(a + 1, 6);
    const mix = smooth((pose - a - .25) / .5);
    const current = mix > .5 ? b : a;
    if (current !== chapter) {
      chapter = current;
      onChapter(current);
    }
    const from = poses[a] ??= type.marks.map((mark, i) => target(a, mark, i));
    const to = mix ? (poses[b] ??= type.marks.map((mark, i) => target(b, mark, i))) : from;
    const radius = Math.min(142, Math.max(82, size * .37));
    const ease = 1 - Math.exp(-16 * dt);
    let moving = pose !== goal;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < type.marks.length; i++) {
      const mark = type.marks[i];
      const p = from[i], q = to[i];
      let x = lerp(p.x, q.x, mix), y = lerp(p.y, q.y, mix);
      if (brush.disturb(mark, x, y, radius, ease)) moving = true;
      x += mark.dx;
      y += mark.dy;
      let opacity = lerp(p.opacity, q.opacity, mix) * (1 - .45 * Math.sin(mix * Math.PI));
      if ((a === 2 && mix < 1) || (b === 2 && mix > 0)) {
        // Keep both the active text and chapter controls clear during the morph.
        const space = chapter === 2
          ? Math.max(Math.abs(x - ox) - gapX, Math.abs(y - oy) - gapY)
          : compact ? height * .52 - y : x - width * .49;
        opacity *= smooth((space + 5) / 21);
        opacity *= smooth((Math.min(y, height - y) - 35) / 42);
      }
      if (opacity < .01) continue;
      ctx.globalAlpha = opacity;
      ctx.fillStyle = inks[chapter === 2 ? i % 4 : mark.leaf];
      const stroke = lerp(p.stroke || 0, q.stroke || 0, mix);
      if (stroke > 3) {
        const angle = Math.atan2(y - oy, x - ox);
        const safe = Math.min(height * .22, 86);
        const edge = (Math.min(y, height - y) - safe) / Math.max(.001, Math.abs(Math.sin(angle)));
        const length = Math.min(stroke, Math.max(0, edge));
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1.8 + 2.1 * mark.tone;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + length * Math.cos(angle), y + length * Math.sin(angle));
        ctx.stroke();
      } else {
        ctx.fillText(mark.glyph, x, y);
      }
    }
    ctx.globalAlpha = 1;
    if (moving) schedule();
  };
  const observer = new ResizeObserver(() => { dirty = true; schedule(); });
  observer.observe(canvas);
  observer.observe(copy);
  root.addEventListener("scroll", schedule, { passive: true });
  schedule();
  return () => {
    observer.disconnect();
    brush.destroy();
    root.removeEventListener("scroll", schedule);
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, width, height);
  };
}
