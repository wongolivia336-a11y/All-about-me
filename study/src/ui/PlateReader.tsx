import { useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n";
import "./PlateReader.css";

const scales = [1, 1.6, 2.5, 4, 6];

export type PlateCrop = { x: number; y: number; level: number };

type PlateReaderProps = {
  title: string;
  description: string;
  folio: string;
  back: string;
  full: string;
  preview?: string;
  aspectRatio: string;
  crop: PlateCrop;
  pages?: { current: number; count: number; turnTo: (page: number) => void };
  close: () => void;
};

export function PlateReader({ title, description, folio, back, full, preview, aspectRatio, crop, pages, close }: PlateReaderProps) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [level, setLevel] = useState(crop.level);
  const [failed, setFailed] = useState(false);
  const anchor = useRef({ x: crop.x, y: crop.y });

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  useLayoutEffect(() => {
    const box = frame.current!;
    box.scrollLeft = box.scrollWidth * anchor.current.x - box.clientWidth / 2;
    box.scrollTop = box.scrollHeight * anchor.current.y - box.clientHeight / 2;
  }, [level, pages?.current]);

  function turnBy(delta: number) {
    if (!pages) return;
    const page = pages.current + delta;
    if (page < 0 || page >= pages.count) return;
    anchor.current = { x: crop.x, y: crop.y };
    setFailed(false);
    pages.turnTo(page);
  }

  function zoom(step: number) {
    const box = frame.current!;
    anchor.current = {
      x: (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth,
      y: (box.scrollTop + box.clientHeight / 2) / box.scrollHeight,
    };
    setLevel(Math.max(0, Math.min(scales.length - 1, level + step)));
  }

  return (
    <dialog ref={dialog} className={pages ? "plate-reader plate-reader--pages" : "plate-reader"} aria-label={title}
      onCancel={(e) => { e.preventDefault(); e.stopPropagation(); close(); }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") { e.preventDefault(); close(); }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === "+" || e.key === "=") zoom(1);
        if (pages && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          if (level && e.target === frame.current) return;
          e.preventDefault();
          turnBy(e.key === "ArrowLeft" ? -1 : 1);
        }
        if (e.key === "-") zoom(-1);
      }}>
      <div className="plate-reader__bar">
        <button type="button" onClick={close}>← {back}</button>
        {pages ? (
          <div className="plate-reader__turn">
            <button type="button" aria-label={zh ? "上一页" : "Previous page"} aria-disabled={pages.current === 0} onClick={() => turnBy(-1)}>‹</button>
            <output aria-live="polite">{folio}</output>
            <button type="button" aria-label={zh ? "下一页" : "Next page"} aria-disabled={pages.current + 1 === pages.count} onClick={() => turnBy(1)}>›</button>
          </div>
        ) : <span>{folio}</span>}
        <button type="button" aria-label={zh ? "缩小" : "Zoom out"} disabled={!level} onClick={() => zoom(-1)}>−</button>
        <output>{Math.round(scales[level] * 100)}%</output>
        <button type="button" aria-label={zh ? "放大" : "Zoom in"} disabled={level === scales.length - 1} onClick={() => zoom(1)}>+</button>
        {!pages && <a href={full} target="_blank" rel="noreferrer">{zh ? "原图" : "Full size"} ↗</a>}
      </div>
      {failed && <p role="status">{preview ? (zh ? "高清图暂时打不开，先看预览。" : "Showing a preview. Full size is unavailable.") : (zh ? "暂时无法载入图版。" : "This page is unavailable.")}</p>}
      <div ref={frame} className="plate-reader__view" tabIndex={0} role="region" aria-label={description}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          const box = e.currentTarget;
          box.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX + box.scrollLeft, y: e.clientY + box.scrollTop };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          e.currentTarget.scrollLeft = drag.current.x - e.clientX;
          e.currentTarget.scrollTop = drag.current.y - e.clientY;
        }}
        onLostPointerCapture={() => { drag.current = null; }}>
        <div className="plate-reader__paper" style={{ aspectRatio, width: scales[level] * 100 + "%", maxWidth: pages ? scales[level] * 990 : undefined }}>
          {preview && <img src={preview} alt="" draggable={false} />}
          {!failed && <img src={full} alt={title} draggable={false} onError={() => setFailed(true)} />}
        </div>
      </div>
    </dialog>
  );
}
