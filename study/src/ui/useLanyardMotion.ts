import { useEffect, useRef } from "react";
import { tactileFeedback } from "../interaction/tactile";

const clamp = (v: number, cap: number) => Math.max(-cap, Math.min(cap, v));

/** A pivot at the ring, a compliant card at the clip, and a short retractable cord. */
export function useLanyardMotion(reduced = false) {
  const hanger = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = hanger.current;
    if (!node || !node.parentElement || reduced) return;
    const root = node;
    const container = node.parentElement;
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)");
    let swing = 0, spin = 0, card = 0, pull = 0, speed = 0;
    let frame = 0, previous = 0, blockedClick = false;
    let limit = 12;
    let hand: {
      id: number; x: number; y: number; start: number; stretch: number; at: number;
      owner: HTMLButtonElement; grip: boolean; dragging: boolean;
    } | null = null;

    function paint() {
      const style = root.style;
      style.setProperty("--fh-swing", swing.toFixed(2) + "deg");
      style.setProperty("--fh-lag", (card - swing).toFixed(2) + "deg");
      style.setProperty("--lanyard-extra", Math.max(0, pull).toFixed(2) + "px");
      style.setProperty("--fh-glint", (card * 2.5 + swing).toFixed(1) + "%");
    }

    function tick(now: number) {
      frame = 0;
      const dt = Math.min(.06, Math.max(.001, (now - previous) / 1000));
      previous = now;
      const n = Math.ceil(dt / .006), h = dt / n;
      for (let i = 0; i < n; ++i) {
        if (!hand?.dragging) {
          spin += (-34 * swing - 5.8 * spin) * h;
          swing = clamp(swing + spin * h, limit);
          speed += (-220 * pull - 15 * speed) * h;
          pull = Math.min(32, pull + speed * h);
        }
        card += (swing - card) * Math.min(1, h / .12);
      }
      const moving = Math.abs(card - swing) > .02 || (!hand?.dragging &&
        Math.abs(spin) + Math.abs(speed) + Math.abs(swing) + Math.abs(pull) > .04);
      if (moving) frame = requestAnimationFrame(tick);
      else if (!hand?.dragging) swing = spin = card = pull = speed = 0;
      else card = swing;
      paint();
    }
    function wake() {
      if (frame || quiet.matches) return;
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = swing = spin = card = pull = speed = 0;
      hand = null;
      blockedClick = false;
      paint();
    }
    function measure() {
      const gap = (container.clientWidth - root.offsetWidth) / 2 - 5;
      limit = Math.max(2, Math.min(15, Math.atan2(gap, root.offsetHeight + 28) * 180 / Math.PI));
    }

    function down(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || hand) return;
      blockedClick = false;
      const owner = (event.target as Element).closest<HTMLButtonElement>("button[data-pull]");
      if (!owner || quiet.matches) return;
      hand = {
        id: event.pointerId, x: event.clientX, y: event.clientY,
        start: swing, stretch: Math.max(0, pull), at: performance.now(),
        owner, grip: owner.dataset.pull === "reel", dragging: false,
      };
    }

    function move(event: PointerEvent) {
      const p = hand;
      if (!p || event.pointerId !== p.id) return;
      const dx = event.clientX - p.x, dy = event.clientY - p.y;
      if (!p.dragging) {
        if (Math.hypot(dx, dy) < 8) return;
        // Reserve vertical movement on the card for native page scrolling.
        if (!p.grip && event.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) {
          hand = null;
          return;
        }
        p.dragging = true;
        try { p.owner.setPointerCapture(p.id); } catch { /* The browser can already own the gesture. */ }
      }
      const now = performance.now();
      const dt = Math.max(8, now - p.at) / 1000;
      const next = 30 * Math.tanh(Math.max(0, p.stretch + dy * .63) / 30);
      const angle = clamp(p.start - Math.atan2(dx, 210 + next) * 180 / Math.PI, limit);
      spin = clamp(spin * .5 + (angle - swing) * .5 / dt, 72);
      speed = clamp(speed * .5 + (next - pull) * .5 / dt, 140);
      swing = angle;
      pull = next;
      p.at = now;
      wake();
    }

    function finish(event: PointerEvent) {
      const p = hand;
      if (!p || event.pointerId !== p.id) return;
      if (event.type === "lostpointercapture" && event.target !== p.owner) return;
      hand = null;
      if (p.dragging) {
        blockedClick = true;
        if (performance.now() - p.at > 75 || event.type !== "pointerup") spin = speed = 0;
        if (event.type === "pointerup" && (pull > 8 || Math.abs(swing) > 5)) tactileFeedback("tick");
      }
      if (p.owner.hasPointerCapture(p.id)) p.owner.releasePointerCapture(p.id);
      wake();
    }

    function click(event: MouseEvent) {
      if (blockedClick && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
        blockedClick = false;
        return;
      }
      if (quiet.matches) return;
      const owner = (event.target as Element).closest("button");
      if (owner?.dataset.pull === "reel") speed = 440;
      spin = swing > 0 ? -26 : 26;
      wake();
    }
    function enter(event: PointerEvent) {
      if (event.pointerType !== "mouse" || quiet.matches || hand) return;
      const rect = root.getBoundingClientRect();
      spin += event.clientX < rect.left + rect.width / 2 ? -22 : 22;
      wake();
    }
    const size = new ResizeObserver(measure);
    size.observe(container);
    measure();
    quiet.addEventListener("change", reset);
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish, true);
    window.addEventListener("pointercancel", finish, true);
    root.addEventListener("lostpointercapture", finish);
    root.addEventListener("click", click, true);
    return () => {
      reset();
      size.disconnect();
      quiet.removeEventListener("change", reset);
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish, true);
      window.removeEventListener("pointercancel", finish, true);
      root.removeEventListener("lostpointercapture", finish);
      root.removeEventListener("click", click, true);
    };
  }, [reduced]);
  return hanger;
}
