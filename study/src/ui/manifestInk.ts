import { cloverType, inkBrush, inks, type TypeMark } from "./inkType";
import "./ManifestInk.css";

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Target = { x: number; y: number; opacity: number; stroke?: number };

// Pair close neighbours across the seven drawings. Reading each one in narrow
// vertical strips keeps the letters in a fold together as they travel.
function inColumns<T extends Pick<Target, "x" | "y">>(items: T[]) {
  const step = Math.ceil(Math.sqrt(items.length));
  items.sort((a, b) => a.x - b.x);
  const order: T[] = [];
  for (let i = 0; i < items.length; i += step) {
    order.push(...items.slice(i, i + step).sort((a, b) => a.y - b.y));
  }
  return order;
}

// Print each glyph once per ink and pixel density. Fractional positions are
// cheap to animate without asking the browser to typeset hundreds per frame.
function printType(marks: TypeMark[], font: string, ratio: number) {
  const page = document.createElement("canvas");
  const glyphs = [...new Set(marks.map(m => m.glyph))];
  const pen = page.getContext("2d")!;
  pen.font = font;
  const cell = Math.ceil(pen.measureText("M").width * ratio * 1.25) * 2;
  page.width = glyphs.length * cell;
  page.height = inks.length * cell;
  pen.scale(ratio, ratio);
  pen.font = font;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  const edge = cell / ratio;
  inks.forEach((ink, row) => {
    pen.fillStyle = ink;
    glyphs.forEach((glyph, col) => pen.fillText(glyph, (col + .5) * edge, (row + .5) * edge));
  });
  return { page, cell, edge, offsets: marks.map(mark => glyphs.indexOf(mark.glyph) * cell) };
}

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
  let print: ReturnType<typeof printType>;
  const poses: Target[][] = [];
  const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
  let still = -1;
  const brush = inkBrush(sticky, () => { still = -1; schedule(); });

  const resize = () => {
    dirty = false;
    still = -1;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    top = parseFloat(getComputedStyle(sticky).top) || 0;
    compact = window.matchMedia("(max-width:740px) and (min-height:491px)").matches;
    // The apparatus is full bleed. Only the ordinary illustrations use a column.
    cx = width * (compact ? .5 : .742);
    // Leave a gutter between the letters and the heading on short, stacked screens.
    const stackedHeight = clamp((height - 420) / 180);
    cy = height * (compact ? lerp(.274, .313, stackedHeight) : .5);
    artW = width * (compact ? .9 : .435);
    artH = Math.min(height * (compact ? lerp(.28, .36, stackedHeight) : .69), artW * 1.15);
    size = Math.min(artW, artH) * .95;
    ox = width / 2;
    oy = root.clientHeight / 2 - top;
    gapX = copy.offsetWidth / 2;
    gapY = copy.offsetHeight / 2;
    // Keep short landscape viewports' controls clear without shifting the origin.
    const copyY = Math.max(oy, Math.min(height * .52, gapY + 64));
    sticky.style.setProperty("--reread-y", copyY + "px");
    gapY += copyY - oy;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    type = cloverType(size);
    type.marks = inColumns(type.marks);
    print = printType(type.marks, type.font, ratio);
    poses.length = 0;
  };

  const target = (scene: number, mark: TypeMark, i: number): Target => {
    const n = type.marks.length, t = i / n;
    const cols = Math.round(Math.sqrt(n * artW / artH));
    const u = (i % cols + .5) / cols - .5;
    const v = (Math.floor(i / cols) + .5) / Math.ceil(n / cols) - .5;
    const fringe = smooth((.53 - Math.abs(u)) / .19) * smooth((.54 - Math.abs(v)) / .21);
    const wash = .44 + .56 * fringe;
    switch (scene) {
      case 0: { // Lines of type rolling over a fold in the sheet.
        const fold = .185 * Math.cos(5.9 * u + 1.35 + v * .37);
        return {
          x: cx + u * artW, y: cy + artH * (fold + .5 * v),
          opacity: Math.floor(i / cols) % 2 ? wash : 0,
        };
      }
      case 1: { // The missing lines leave the outline of four petals.
        const hole = Math.hypot(Math.abs(artW * u) / size - .135, Math.abs(artH * v) / size - .135);
        return { x: cx + u * artW, y: cy + v * artH, opacity: wash * smooth((hole - .10) / .055) };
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
          opacity: visible ? smooth(reach / 68) * (rank === 0 ? .76 : .96) : 0,
        };
      }
      case 3: { // A small check held inside the typeset rings.
        const ticks = Math.max(9, Math.round(size / 28));
        if (i < ticks) {
          const f = i / (ticks - 1);
          return {
            x: cx + size * (.28 * f - .14),
            y: cy + size * (.093 - Math.abs(f - .36) * .33),
            opacity: 1.15,
          };
        }
        const ring = (i - ticks) % 3, r = .54 + ring * .215;
        const count = Math.min(Math.floor((n - ticks) / 3), Math.round(artW * .16 * r));
        const k = Math.floor((i - ticks) / 3);
        const a = (k % count + .27 * ring) * Math.PI * 2 / count;
        return {
          x: cx + Math.cos(a) * artW * r * .47,
          y: cy + Math.sin(a) * size * r * .32,
          opacity: k < count ? .93 - ring * .16 + .1 * Math.sin(a * 2 + ring) : 0,
        };
      }
      case 4: {
        const point = question[i % question.length];
        const space = Math.min(artW / 25, artH / 17);
        return {
          x: cx + point.x * space, y: cy + point.y * space,
          opacity: i < question.length ? (Math.abs(point.x) < 7 ? 1.1 : .68) : 0,
        };
      }
      case 5: {
        const ripple = .15 * Math.sin(u * 7 + v * .3);
        return { x: cx + artW * u, y: cy + artH * (.73 * v + ripple), opacity: wash * (.78 + v * .35) };
      }
      default:
        return { x: cx + mark.x * size, y: cy + mark.y * size,
          opacity: 1 - .38 * smooth((Math.hypot(mark.x, mark.y) - .26) / .24) };
    }
  };

  const drawing = (index: number) => {
    if (poses[index]) return poses[index];
    const points = type.marks.map((mark, i) => target(index, mark, i));
    // The bookmark already has the glyphs in their original leaf positions.
    poses[index] = index === 6 ? points : inColumns(points);
    return poses[index];
  };

  const draw = (now: number) => {
    frame = 0;
    const bounds = section.getBoundingClientRect();
    if (bounds.top >= root.clientHeight || bounds.bottom <= 0) { last = 0; return; }
    if (dirty) resize();
    if (!width || !height) return;
    const resumed = !last || now - last > 350;
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    const progress = (top + root.getBoundingClientRect().top - bounds.top) / Math.max(1, section.offsetHeight - sticky.offsetHeight);
    const goal = clamp((progress - .025) / .87) * 6;
    pose = pose === -1 || (resumed && Math.abs(goal - pose) > 1) || Math.abs(goal - pose) < .002
      ? goal : lerp(pose, goal, 1 - Math.exp(-13 * dt));
    const a = Math.floor(pose), b = Math.min(a + 1, 6);
    const phase = pose - a;
    const mix = smooth((phase - .07) / .86);
    const current = mix > .5 ? b : a;
    if (current !== chapter) {
      chapter = current;
      onChapter(current);
    }
    const entry = smooth((root.clientHeight - bounds.top) / height);
    const exit = smooth((bounds.bottom - top) / height);
    const paper = entry * exit;
    // Scroll can continue through the pause around a chapter stop. Keep the
    // existing impression until the next morph, entry/exit or pointer wake.
    const held = paper === 1 && (mix === 0 || mix === 1);
    if (held && still === current) {
      if (pose !== goal) schedule();
      return;
    }
    still = held ? current : -1;
    const from = drawing(a), to = mix ? drawing(b) : from;
    const burst = a === 2 ? 1 - mix : b === 2 ? mix : 0;
    const { page, offsets, cell, edge } = print;
    const radius = Math.min(142, Math.max(82, size * .37));
    const ease = 1 - Math.exp(-16 * dt);
    let moving = pose !== goal;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < type.marks.length; i++) {
      const mark = type.marks[i];
      const p = from[i], q = to[i];
      // A few rows lift first. The same shallow arcs run backwards on rewind.
      const lag = .12 * mark.x + .055 * mark.y + .046 * (mark.tone - .5);
      const t = mix === 0 || mix === 1 ? mix : smooth((phase - .18 - lag) / .64);
      const lift = 4 * t * (1 - t);
      const bend = lift * (.055 + mark.tone * .095);
      let x = lerp(p.x, q.x, t) - (q.y - p.y) * bend;
      let y = lerp(p.y, q.y, t) + (q.x - p.x) * bend;
      y += (1 - entry) * size * (.13 + .17 * mark.tone);
      if (exit < 1) {
        x = lerp(cx, x, .78 + .22 * exit);
        y = lerp(cy, y, .78 + .22 * exit);
      }
      if (brush.disturb(mark, x, y, radius, ease)) {
        moving = true;
        still = -1;
      }
      x += mark.dx;
      y += mark.dy;
      const density = .52 + .345 * mark.tone;
      let opacity = lerp(p.opacity, q.opacity, t) * density * paper * (1 - .18 * lift);
      if (burst > 0) {
        // Clear the centre before the question arrives. Release the side column
        // afterwards, with no abrupt change in the mask or colour at half-time.
        const centre = Math.max(Math.abs(x - ox) - gapX, Math.abs(y - oy) - gapY);
        const side = compact ? height * .52 - y : x - width * .49;
        opacity *= lerp(1, smooth((centre + 5) / 23), smooth((burst - .16) / .28));
        opacity *= lerp(smooth(side / 25), 1, smooth((burst - .53) / .29));
        opacity *= smooth((Math.min(y, height - y) - 35) / 42);
      }
      if (opacity < .01) continue;
      if (mark.dx || mark.dy) brush.catchLight(mark, x, y, opacity);
      const stroke = lerp(p.stroke || 0, q.stroke || 0, t);
      const line = smooth((stroke - 2) / 18);
      if (line > 0) {
        // A tapered impression from the nib, with no hard swap to a solid bar.
        const d = Math.max(1, Math.hypot(x - ox, y - oy));
        const dx = (x - ox) / d, dy = (y - oy) / d;
        const safe = Math.min(height * .22, 86);
        const room = (Math.min(y, height - y) - safe) / Math.max(.001, Math.abs(dy));
        const length = Math.min(stroke, Math.max(0, room));
        const half = 1.1 + 1.26 * mark.tone;
        ctx.globalAlpha = opacity * line;
        ctx.fillStyle = inks[mark.leaf];
        ctx.beginPath();
        ctx.moveTo(x - dy * half, y + dx * half);
        ctx.lineTo(x + length * dx, y + length * dy);
        ctx.lineTo(x + dy * half, y - dx * half);
        ctx.quadraticCurveTo(x - dx * half * 2, y - dy * half * 2, x - dy * half, y + dx * half);
        ctx.fill();
      }
      if (line < 1) {
        ctx.globalAlpha = opacity * (1 - line);
        ctx.drawImage(page, offsets[i], mark.leaf * cell, cell, cell, x - edge / 2, y - edge / 2, edge, edge);
      }
    }
    ctx.globalAlpha = 1;
    brush.expose(ctx, radius);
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
