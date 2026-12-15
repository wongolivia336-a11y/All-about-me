import { HEART_PATH } from "../brand/heartPath";

// A darker impression of the four pastel petals keeps small type legible on paper.
export const inks = ["#627d55", "#b65d70", "#4f719a", "#b57c2a"];
export const inkFont = (size: number) => `bold ${size}px ui-monospace, "SFMono-Regular", Consolas, monospace`;

export type TypeMark = {
  x: number; y: number; dx: number; dy: number;
  leaf: number; glyph: string; tone: number;
};

/** A fixed grid through the brand heart, shared by the opening and the bookmark. */
export function cloverType(size: number) {
  const cells = 2 * Math.max(9, Math.min(17, Math.round(size / 25)));
  const mask = document.createElement("canvas").getContext("2d")!;
  const path = new Path2D(HEART_PATH);
  const marks: TypeMark[] = [];
  const glyphs = "*#+:01+/*+x=%";
  for (let j = 0; j < cells; j++) {
    for (let i = 0; i < cells; i++) {
      const x = (i + .5) / cells - .5;
      const y = (j + .5) / cells - .5;
      // Reflect each quadrant into the upright heart's coordinate system.
      const u = Math.abs(x), v = Math.abs(y);
      if (!mask.isPointInPath(path, (u - v) * 184, 4 - (u + v) * 184)) continue;
      const leaf = (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0);
      const tone = (1 + Math.sin(i * 13.3 + j * 7.7 + Math.cos(i * j))) / 2;
      const glyph = glyphs[(i * 7 + j * 3 + Math.round(19 * tone)) % glyphs.length];
      marks.push({ x, y, leaf, tone, glyph, dx: 0, dy: 0 });
    }
  }
  return { marks, font: inkFont(Math.round(size / cells * 1.17)) };
}

/** A shallow wake. The last displaced mark can put the whole canvas to sleep. */
export function inkBrush(surface: HTMLElement, invalidate: () => void) {
  let x = 0, y = 0, inside = false;
  // Each ink tints the paper under its own moving letters. No central lamp.
  const washes = ["#a5b69a", "#d89b98", "#90abcd", "#d9b481"].map(color => ({
    color, x: 0, y: 0, weight: 0,
  }));
  const move = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    const rect = surface.getBoundingClientRect();
    x = event.clientX - rect.left;
    y = event.clientY - rect.top;
    inside = true;
    invalidate();
  };
  const leave = () => { inside = false; invalidate(); };
  const release = (event: PointerEvent) => { if (event.pointerType !== "mouse") leave(); };
  surface.addEventListener("pointermove", move, { passive: true });
  surface.addEventListener("pointerdown", move, { passive: true });
  surface.addEventListener("pointerleave", leave);
  surface.addEventListener("pointercancel", leave);
  surface.addEventListener("pointerup", release);
  window.addEventListener("blur", leave);
  return {
    disturb(mark: TypeMark, tx: number, ty: number, radius: number, ease: number) {
      const a = tx - x, b = ty - y;
      const d = inside ? Math.hypot(a, b) : radius;
      if (d >= radius && !mark.dx && !mark.dy) return false;
      // Ease out the force close to the pointer so it doesn't punch a hole.
      const push = d < radius ? (1 - d / radius) ** 2 * .32 / (d / radius + .13) : 0;
      const dx = (a - b * .4) * push, dy = (b + a * .4) * push;
      const moving = Math.abs(dx - mark.dx) + Math.abs(dy - mark.dy) > .08;
      mark.dx = moving ? mark.dx + (dx - mark.dx) * ease : dx;
      mark.dy = moving ? mark.dy + (dy - mark.dy) * ease : dy;
      return moving;
    },
    // Follow the displaced ink instead of tracing the cursor over blank paper.
    catchLight(mark: TypeMark, px: number, py: number, opacity: number) {
      const weight = (Math.abs(mark.dx) + Math.abs(mark.dy)) * opacity;
      const wash = washes[mark.leaf];
      wash.x += px * weight;
      wash.y += py * weight;
      wash.weight += weight;
    },
    expose(ctx: CanvasRenderingContext2D, radius: number) {
      const total = washes.reduce((sum, wash) => sum + wash.weight, 0);
      if (!total) return;
      const spread = radius * 1.52;
      for (const wash of washes) {
        if (!wash.weight) continue;
        ctx.save();
        ctx.globalCompositeOperation = "destination-over";
        // Share one opacity budget where all four inks meet.
        ctx.globalAlpha = Math.min(.14, .2 * wash.weight / (total + 90));
        ctx.translate(wash.x / wash.weight, wash.y / wash.weight);
        ctx.scale(1.14, .88);
        const tint = ctx.createRadialGradient(0, 0, 0, 0, 0, spread);
        tint.addColorStop(0, wash.color);
        tint.addColorStop(.3, wash.color + "c0");
        tint.addColorStop(.7, wash.color + "34");
        tint.addColorStop(1, wash.color + "00");
        ctx.fillStyle = tint;
        ctx.fillRect(-spread, -spread, spread * 2, spread * 2);
        ctx.restore();
        wash.x = wash.y = wash.weight = 0;
      }
    },
    destroy() {
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerdown", move);
      surface.removeEventListener("pointerleave", leave);
      surface.removeEventListener("pointercancel", leave);
      surface.removeEventListener("pointerup", release);
      window.removeEventListener("blur", leave);
    },
  };
}
