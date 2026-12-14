import { useCallback, useEffect, useRef, useState } from "react";
import type { ArchiveEntry } from "../data/library";
import { useLanguage } from "../i18n";
import { PlateReader, type PlateCrop } from "./PlateReader";
import "./ZhenruStudy.css";

const directory = "/portfolio/zhenru";
const pageCount = 49;
const chapters = [
  { start: 1, zh: "缘起", en: "Beginnings" },
  { start: 7, zh: "修缮与使用", en: "Restoration and use" },
  { start: 14, zh: "史料与方法", en: "Sources and method" },
  { start: 24, zh: "屋中之屋", en: "A roof within a roof" },
  { start: 32, zh: "因位而形", en: "Form and position" },
  { start: 39, zh: "数字记录", en: "Digital records" },
  { start: 45, zh: "文献索引", en: "References" },
];
type Slide = { title: string; notes: string; source: string };
const pad = (n: number) => String(n).padStart(2, "0");

function useLecture() {
  const [slides, setSlides] = useState<Slide[] | null>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function readNotes() {
      const response = await fetch(directory + "/lecture.json", { signal: controller.signal });
      if (!response.ok) throw new Error("Study unavailable");
      const data = await response.json();
      if (!Array.isArray(data.slides) || data.slides.length !== pageCount) throw new Error("Incomplete lecture");
      if (!controller.signal.aborted) setSlides(data.slides);
    }
    readNotes().catch(() => { if (!controller.signal.aborted) setSlides(null); });
    return () => controller.abort();
  }, [attempt]);

  return { slides, retry: () => { setSlides(undefined); setAttempt(n => n + 1); } };
}

export default function ZhenruStudy({ entry }: { entry: ArchiveEntry }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState<PlateCrop | null>(null);
  const [failed, setFailed] = useState(false);
  const { slides, retry } = useLecture();
  const root = useRef<HTMLDivElement>(null);
  const reading = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const ignoreTap = useRef(false);
  const chapter = chapters.filter(item => item.start <= page).at(-1)!;
  const slide = slides?.[page - 1];
  const following = slides?.[page];
  const image = `${directory}/${pad(page)}.webp`;
  const title = zh ? "错位的中心" : "Displaced Centers";
  const folio = `${pad(page)} / ${pageCount}`;
  const caption = slide?.title || title;

  const turn = useCallback((n: number) => {
    if (n < 1 || n > pageCount || n === page) return;
    // After a long note, bring the next plate just below the pinned toolbar.
    const panel = root.current?.closest<HTMLElement>(".archive__project-detail");
    const tools = panel?.querySelector(".archive__project-toolbar");
    const spread = root.current?.querySelector(".zr__spread");
    if (panel && tools && spread) {
      const delta = spread.getBoundingClientRect().top - tools.getBoundingClientRect().bottom;
      if (delta < 0) panel.scrollTop += delta;
    }
    setPage(n);
    if (reading.current) reading.current.scrollTop = 0;
    setFailed(false);
  }, [page]);

  useEffect(() => {
    // ProjectDetail receives focus on entry, before the first control does.
    const frame = root.current?.closest<HTMLElement>(".archive__project-detail");
    function navigate(event: KeyboardEvent) {
      if (zoom || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
      if (event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      turn(page + (event.key === "ArrowRight" ? 1 : -1));
    }
    frame?.addEventListener("keydown", navigate);
    return () => frame?.removeEventListener("keydown", navigate);
  }, [page, zoom, turn]);

  return (
    <div className="zr" ref={root}>
      <header className="zr__mast">
        <div>
          <h2 id="project-detail-title">{title}</h2>
          <p>{zh ? "真如寺大殿的局部构造与整体秩序" : "Structure and spatial order in the main hall of Zhenru Temple"}</p>
        </div>
        <p>{zh ? "王心蕊" : "Olivia Wong"}　{entry.year}<br />
          <span>{zh ? "设计理论　定性历史研究" : "Historical study in Chinese"}</span></p>
      </header>
      <div className="zr__spread">
        <div className="zr__plates">
          <div className="zr__turn">
            <label className="zr__selector">
              <span>{chapter[language]}</span>
              <select aria-label={zh ? "选择章节" : "Choose chapter"} value={chapter.start}
                onChange={event => turn(Number(event.target.value))}>
                {chapters.map(item => <option key={item.start} value={item.start}>
                  {pad(item.start)}　{item[language]}
                </option>)}
              </select>
            </label>
            <button type="button" aria-label={zh ? "上一页" : "Previous slide"} disabled={page === 1}
              onClick={() => turn(page - 1)}>←</button>
            <label className="zr__selector zr__page">
              <span>{folio}</span>
              <select aria-label={zh ? "跳至页码" : "Go to slide"} value={page}
                onChange={event => turn(Number(event.target.value))}>
                {Array.from({ length: pageCount }, (_, index) =>
                  <option lang="zh" key={index} value={index + 1}>{pad(index + 1)}　{slides?.[index].title}</option>
                )}
              </select>
            </label>
            <button type="button" aria-label={zh ? "下一页" : "Next slide"} disabled={page === pageCount}
              onClick={() => turn(page + 1)}>→</button>
          </div>
          <button className="zr__plate" type="button"
            aria-label={failed ? (zh ? "重新载入图版" : "Reload slide") : (zh ? "放大图版 " : "Enlarge slide ") + caption}
            aria-haspopup={failed ? undefined : "dialog"}
            onPointerDown={event => {
              ignoreTap.current = false;
              if (!event.isPrimary || event.pointerType === "mouse") return;
              gesture.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerCancel={() => { gesture.current = null; }}
            onPointerUp={event => {
              const start = gesture.current;
              gesture.current = null;
              if (!start || !event.isPrimary) return;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (Math.abs(dx) < 35 || Math.abs(dx) < 1.45 * Math.abs(dy)) return;
              ignoreTap.current = true;
              turn(page + (dx < 0 ? 1 : -1));
            }}
            onClick={event => {
              if (event.detail && ignoreTap.current) return;
              if (failed) { setFailed(false); return; }
              const box = event.currentTarget.getBoundingClientRect();
              setZoom({
                x: event.detail ? (event.clientX - box.left) / box.width : .5,
                y: event.detail ? (event.clientY - box.top) / box.height : .5,
                level: window.innerWidth < 650 ? 2 : 0,
              });
            }}>
            {failed ? <span>{zh ? "图版未载入，点此重试" : "Slide unavailable. Tap to retry."}</span> :
              <img key={page} src={image} alt={caption} lang="zh" width="1920" height="1080" draggable={false}
                onError={() => setFailed(true)} />}
          </button>
          <div className="zr__artline">
            <span>{zh ? "点图放大" : "Select to enlarge"} ＋</span>
            <span className="zr__keys">{zh ? "左右键翻页" : "Use ← → to turn pages"}</span>
            <span className="zr__swipe">{zh ? "左右滑动翻页" : "Swipe to turn pages"}</span>
          </div>
        </div>
        <section className="zr__text" aria-label={zh ? "本页讲稿" : "Speaker notes"}>
          <div className="zr__rubric" aria-live="polite" aria-atomic="true">
            <span>{zh ? "本页讲稿" : "Notes in Chinese"}</span>
            <span>{folio}</span>
          </div>
          <div className="zr__reading" lang="zh" tabIndex={0} ref={reading}>
            {slide ? <>
              {page > 1 && <h3>{slide.title}</h3>}
              <p>{slide.notes}</p>
              {slide.source && <p className="zr__source">{slide.source}</p>}
            </> : slides === null ?
              <button onClick={retry} type="button">{zh ? "重新载入讲稿" : "Reload notes"} ↻</button> :
              <p role="status">{zh ? "正在翻开讲稿…" : "Opening notes…"}</p>}
          </div>
          {following && (
            <button type="button" className="zr__continue" onClick={() => {
              turn(page + 1);
              root.current?.querySelector<HTMLButtonElement>(".zr__plate")?.focus({ preventScroll: true });
            }}>
              <span>{zh ? "下一页" : "Next"} {pad(page + 1)}</span>
              <span lang="zh">{following.title}</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </section>
      </div>
      <footer className="zr__links">
        <a href={directory + "/zhenru.pptx"} download="错位的中心-真如寺研究.pptx">{zh ? "下载 PPTX" : "Download PPTX"} ↓</a>
        <a href={entry.links[0].url} target="_blank" rel="noreferrer">{zh ? "走进三维大殿" : "Explore in 3D"} ↗</a>
        <a href={entry.links[1].url} target="_blank" rel="noreferrer">GitHub ↗</a>
      </footer>
      {zoom && <PlateReader title={caption} description={caption} folio={folio} full={image}
        back={zh ? "讲稿" : "Notes"} aspectRatio="16 / 9" crop={zoom} close={() => setZoom(null)} />}
    </div>
  );
}
