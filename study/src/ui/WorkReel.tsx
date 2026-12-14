import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "../i18n";
import { tactileFeedback } from "../interaction/tactile";
import type { ArchiveEntry } from "../data/library";
import "./WorkReel.css";

// A single registered print stays still beneath the lens. Only a deliberate
// drag or swipe bends the sheet, never the pointer crossing a card boundary.
export function BentPrint({ src }: { src: string }) {
  return <span className="print-arc" aria-hidden="true">
    <img src={src} alt="" loading="lazy" draggable={false} decoding="async"
      onLoad={({ currentTarget: image }) => {
        image.closest<HTMLElement>(".photo")?.style.setProperty("--print-ratio", String(image.naturalWidth / image.naturalHeight));
      }} />
  </span>;
}

type Props = {
  entries: readonly ArchiveEntry[];
  active: boolean;
  reduced: boolean;
  children: (entry: ArchiveEntry, index: number) => ReactNode;
};

export function WorkReel({ entries, active, reduced, children }: Props) {
  const { language, copy } = useLanguage();
  const track = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [wide, setWide] = useState(false);
  const [visible, setVisible] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const count = entries.length;
  const swipe = useRef<{ id: number; x: number; dx: number } | null>(null);
  const touchOrigin = useRef<number | null>(null);
  const settleFrame = useRef(0);
  const suppressClick = useRef(false);
  const moving = useRef<Animation[]>([]);
  const zh = language === "zh";
  const cancel = useCallback(() => {
    cancelAnimationFrame(settleFrame.current);
    moving.current.forEach(a => a.cancel());
    moving.current = [];
  }, []);
  useEffect(() => {
    const row = track.current;
    if (!row) return;
    const media = matchMedia("(min-width:741px) and (hover:hover) and (pointer:fine)");
    const layout = () => { cancel(); setWide(media.matches); if (!media.matches) setFirst(0); };
    layout();
    media.addEventListener("change", layout);
    const observer = new IntersectionObserver(([e]) => setVisible(e.intersectionRatio > .62), {threshold: [.62,.7,1]});
    observer.observe(row);
    return () => { observer.disconnect(); media.removeEventListener("change", layout); cancel(); };
  }, [cancel]);
  // Move the original buttons, including their focus and labels. Only the
  // disappearing plate crosses the seam, while it is completely transparent.
  const turn = useCallback((direction: number, manual = true) => {
    const row = track.current;
    if (!wide || !row || count < 2 || moving.current.length) return;
    if (manual) { setPaused(true); tactileFeedback("tick"); }
    const cards = Array.from(row.querySelectorAll<HTMLElement>(".work"));
    const pitch = cards[1].offsetLeft - cards[0].offsetLeft;
    const next = (first + direction + count) % count;
    if (reduced || !row.animate) { setFirst(next); return; }
    const shift = -pitch * direction;
    const ease = "cubic-bezier(.32,0,.18,1)";
    moving.current = cards.map((card, i) => {
      const wrap = i === (direction > 0 ? 0 : count - 1);
      const x = (n: number) => "translate3d(" + n + "px,0,0)";
      const arrived = -shift * (count - 1);
      const frames = wrap ? [
        { transform: x(0), opacity: 1, easing: "ease-in" },
        { transform: x(shift * .74) + " rotateY(" + 34*direction + "deg)", opacity: 0, offset: .39 },
        { transform: x(arrived - shift * .58) + " rotateY(" + -30*direction + "deg)", opacity: 0, offset: .4, easing: "ease-out" },
        { transform: x(arrived), opacity: 1 },
      ] : [{ transform: x(0), easing: ease }, { transform: x(shift) }];
      return card.animate(frames, { duration: manual ? 620 : 1150, fill: "forwards" });
    });
    const batch = moving.current;
    batch[0].onfinish = () => {
      if (batch !== moving.current) return;
      setFirst(next);
    };
  }, [count, first, wide, reduced]);

  useEffect(() => {
    if (!wide || !visible || !active || reduced || paused || engaged || count < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !swipe.current && !track.current?.querySelector("[data-lens-open],:focus")) turn(1, false);
    }, 7000);
    return () => clearInterval(timer);
  }, [wide, visible, active, reduced, paused, engaged, count, turn]);
  // Before paint, release transforms after React has reordered the same nodes.
  useLayoutEffect(() => { cancel(); }, [cancel, first, active, reduced]);
  const showPage = (index: number) => {
    const row = track.current;
    const card = row?.children[index];
    if (!row || !(card instanceof HTMLElement)) return;
    row.scrollTo({ left:card.offsetLeft, behavior:reduced ? "instant" : "smooth" });
  };
  return <div className="work-reel" onPointerEnter={e => { if (e.pointerType === "mouse") setEngaged(true); }} onPointerLeave={() => setEngaged(false)}>
    {wide && count > 1 && <div className="reel-handle">
      <button type="button" aria-label={zh ? "向前转" : "Previous print"} onClick={() => turn(-1)}>←</button>
      {!reduced && <button className="reel-play" type="button" aria-label={paused ? (zh ? "自动转动" : "Play") : (zh ? "暂停转动" : "Pause")} onClick={() => { setPaused(!paused); tactileFeedback("tick"); }}>
        <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d={paused ? "M4 2L14 8 4 14Z" : "M3 2H6V14H3ZM10 2H13V14H10Z"}/></svg>
      </button>}
      <button type="button" aria-label={zh ? "向后转" : "Next print"} onClick={() => turn(1)}>→</button>
    </div>}
    <div id="track" ref={track} className="works-track" role="region" aria-label={copy.selectedWorks} tabIndex={0}
      onTouchStart={e => {
        cancelAnimationFrame(settleFrame.current);
        touchOrigin.current = !wide && e.touches.length === 1 && !(e.target as Element).closest("[data-lens-open]") ? e.currentTarget.scrollLeft : null;
      }}
      onTouchCancel={() => { touchOrigin.current = null; }}
      onTouchEnd={e => {
        const start = touchOrigin.current;
        touchOrigin.current = null;
        if (start == null || e.changedTouches.length !== 1) return;
        const row = e.currentTarget;
        const pitch = (row.children[1] as HTMLElement | undefined)?.offsetLeft;
        if (!pitch) return;
        // Preserve native panning and inertia. Help only a short, deliberate
        // horizontal stroke which would otherwise snap back on a wide phone.
        const delta = (row.scrollLeft - start) / pitch;
        if (Math.abs(delta) < .22 || Math.abs(delta) >= .5) return;
        const index = Math.round(start / pitch) + Math.sign(delta);
        settleFrame.current = requestAnimationFrame(() => showPage(index));
      }}
      onScroll={e => {
        const row = e.currentTarget;
        const pitch = row.children[1] instanceof HTMLElement ? row.children[1].offsetLeft - (row.children[0] as HTMLElement).offsetLeft : 0;
        if (!wide && pitch > 0) setPage(Math.max(0, Math.min(count - 1, Math.round(row.scrollLeft / pitch))));
      }}
      onFocusCapture={() => setPaused(true)}
      onKeyDown={e => {
        if (!wide || !["ArrowLeft","ArrowRight"].includes(e.key)) return;
        e.preventDefault(); turn(e.key === "ArrowLeft" ? -1 : 1);
      }}
      onDragStart={e => e.preventDefault()}
      onPointerDown={e => {
        suppressClick.current = false;
        if (!wide || !e.isPrimary || e.button !== 0 || e.pointerType !== "mouse" || e.currentTarget.querySelector("[data-lens-open]")) return;
        swipe.current = { id:e.pointerId, x:e.clientX, dx:0 };
      }}
      onPointerMove={e => {
        const drag = swipe.current;
        if (!drag || drag.id !== e.pointerId || !e.buttons) return;
        drag.dx = e.clientX - drag.x;
        if (Math.abs(drag.dx)<7 && !suppressClick.current) return;
        if (!suppressClick.current) e.currentTarget.setPointerCapture(e.pointerId);
        suppressClick.current = true;
        e.currentTarget.style.setProperty("--tug", (12 * Math.tanh(drag.dx / 70)) + "deg");
      }}
      onPointerUp={e => {
        const drag = swipe.current;
        swipe.current = null;
        e.currentTarget.style.removeProperty("--tug");
        if (drag && Math.abs(drag.dx)>32) turn(drag.dx < 0 ? 1 : -1);
      }}
      onPointerCancel={e => { swipe.current=null; e.currentTarget.style.removeProperty("--tug"); }}
      onClickCapture={e => {
        if (suppressClick.current && e.detail) { e.preventDefault(); e.stopPropagation(); }
        suppressClick.current = false;
      }}>
      {entries.map((_, i) => {
        const index = (first + i) % count;
        return children(entries[index],index);
      })}
    </div>
    {!wide && count > 1 && <div className="print-pager" role="group" aria-label={copy.selectedWorks}>
      {entries.map((entry, index) => <button type="button" key={entry.id} aria-current={index === page}
        aria-label={zh ? "第 " + (index+1) + " 件作品" : "Show work " + (index+1)}
        onClick={() => {
          showPage(index);
          tactileFeedback("tick");
        }} />)}
    </div>}
  </div>;
}
