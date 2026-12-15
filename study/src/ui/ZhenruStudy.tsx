import { useReaderState } from "./useReaderState";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ArchiveEntry } from "../data/library";
import { useLanguage } from "../i18n";
import { PlateReader, type PlateCrop } from "./PlateReader";
import { ProjectLink } from "./ProjectLink";
import { ZhenruLoading } from "./ZhenruLoading";
import "./ZhenruStudy.css";

const directory = "/portfolio/zhenru";
const pageCount = 49;
const chapters = [
  { start: 1, zh: "缘起", en: "Beginnings" },
  { start: 14, zh: "史料与方法", en: "Sources and method" },
  { start: 24, zh: "屋中之屋", en: "A roof within a roof" },
  { start: 32, zh: "因位而形", en: "Form and position" },
  { start: 39, zh: "发现与结语", en: "Findings" },
  { start: 45, zh: "文献索引", en: "References" },
];
const highlights = [
  { page: 1, zh: "封面", en: "Cover", summary: "I set out to build a 3D model of the hall. Then I had to decide where to put the ridge. Standing before the Buddha, I’d seen a peak overhead that didn’t line up with the ridge outside." },
  { page: 29, zh: "屋顶剖面", en: "Roof section", summary: "From the worship area, the small roof seems complete and perfectly centred. The section shows how the carpenters worked its northern slope into the pitch of the main roof." },
  { page: 33, zh: "跨间木构", en: "One timber", summary: "The column marks the edge of the central bay. The red timber extends beyond it. One end turns the corner of a bracket set here and the other forms part of a second set in the next bay." },
  { page: 38, zh: "第 37 则墨书", en: "Inscription 37", summary: "The ink inscription tells us where to fit this piece of wood in the central bay. It says nothing about the far end. For that, I had to go back to the survey of the hall." },
  { page: 43, zh: "论文提纲", en: "Paper outline", summary: "I took the title of the paper from those two ridges. By the time I returned to the model, I was puzzling over how to record a single piece of wood so that someone studying either bay could find it." },
];
// These are reading prompts for the site. The lecture and its notes stay intact.
const perspectives = [
  { page: 12, zh: "艺术史", en: "Art history", prompt: {
    zh: "一朵朵斗栱略有不同，远看一整道檐口，节奏从哪里来？",
    en: "If the brackets vary, what gives the whole line of eaves its rhythm?",
  } },
  { page: 36, zh: "人类史", en: "Human history", prompt: {
    zh: "六百多年后，两位老木匠还能从元代的墨书里读懂多少同行的手艺？",
    en: "What could two carpenters recognise of their own craft in marks left six centuries earlier?",
  } },
  { page: 16, zh: "社会史", en: "Social history", prompt: {
    zh: "四月初八，进香、看戏、做买卖的人怎样挤满了山门外的路？",
    en: "How did pilgrims, theatre audiences and traders all come to fill the roads outside the gate?",
  } },
  { page: 35, zh: "技术史", en: "History of technology", prompt: {
    zh: "榫口边只剩半截墨迹。木匠先写字，还是先开榫？",
    en: "An ink mark breaks off at a joint. Which came first, the writing or the cut?",
  } },
  { page: 11, zh: "设计史", en: "Design history", prompt: {
    zh: "大修时，三朵残件拼成一个范本。照它复制四十一朵斗栱，哪些细节会随之消失？",
    en: "Restorers pieced together one pattern from three surviving brackets. What might be lost in the forty-one copies?",
  } },
];

type Slide = {
  title: string;
  notes: string;
  source: string;
  links?: { label: string; url: string }[];
};
const pad = (n: number) => String(n).padStart(2, "0");

function useLecture() {
  const [slides, setSlides] = useState<Slide[] | null>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function readNotes() {
      const response = await fetch(directory + "/lecture.json?original", { signal: controller.signal });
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

export default function ZhenruStudy({ entry, embedded = false }: { entry: ArchiveEntry; embedded?: boolean }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const [page, setPage] = useState(embedded ? 29 : 1);
  const [detail, setDetail] = useState(false);
  const [zoom, setZoom] = useReaderState<PlateCrop>("zhenru");
  const [plateState, setPlateState] = useState<"waiting" | "ready" | "failed">("waiting");
  const loading = plateState === "waiting";
  const failed = plateState === "failed";
  const waitLabel = zh ? "正在载入图版…" : "Loading slide…";
  const { slides, retry } = useLecture();
  const root = useRef<HTMLDivElement>(null);
  const reading = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const ignoreTap = useRef(false);
  const chapter = chapters.filter(item => item.start <= page).at(-1)!;
  const slide = slides?.[page - 1];
  const following = slides?.[page];
  const highlight = highlights.find(item => item.page === page);
  const image = `${directory}/${pad(page)}${detail ? "-detail" : ""}.webp?original`;
  const title = zh ? "错位的中心" : "Displaced Centers";
  const folio = `${pad(page)} / ${pageCount}`;
  const caption = (slide?.title || title) + (detail ? (zh ? "（补图）" : " (detail)") : "");

  const turn = useCallback((n: number) => {
    if (n < 1 || n > pageCount) return;
    // After a long note, bring the next plate just below the pinned toolbar.
    const panel = root.current?.closest<HTMLElement>(".archive__project-detail, .quick-read-page");
    const tools = panel?.querySelector(".archive__project-toolbar, .quick-read-page__header");
    const spread = root.current?.querySelector(".zr__highlights");
    if (panel && tools && spread) {
      const delta = spread.getBoundingClientRect().top - tools.getBoundingClientRect().bottom;
      if (delta < 0) panel.scrollTop += delta;
    }
    if (n === page) return;
    setPage(n);
    setDetail(false);
    if (reading.current) reading.current.scrollTop = 0;
    setPlateState("waiting");
  }, [page]);

  useEffect(() => {
    // ProjectDetail receives focus on entry, before the first control does.
    const frame = root.current?.closest<HTMLElement>(".archive__project-detail, .quick-read-page");
    function navigate(event: KeyboardEvent) {
      if (zoom || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
      if (event.target instanceof Node && event.target !== frame && !root.current?.contains(event.target)) return;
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
          {embedded ? <h1 id="quick-read-title">{title}</h1> : <h2 id="project-detail-title">{title}</h2>}
          <p>{zh ? "真如寺大殿的局部构造与整体秩序" : "Structure and spatial order in the main hall of Zhenru Temple"}</p>
        </div>
        <div className="zr__credit">
          <p>{zh ? "王心蕊" : "Olivia Wong"}　{entry.year}</p>
          <ProjectLink href={entry.links[0].url} target="_blank" rel="noreferrer">{zh ? "走进三维大殿" : "Explore in 3D"} ↗</ProjectLink>
        </div>
      </header>
      <div className="zr__highlights" role="group" aria-label={zh ? "研究选页" : "Selected slides"}>
        {highlights.map(item => (
          <button type="button" key={item.page} aria-pressed={page === item.page} onClick={() => turn(item.page)}>
            <span>{pad(item.page)}</span>{item[language]}
          </button>
        ))}
      </div>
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
            aria-busy={loading} aria-disabled={loading}
            aria-label={loading ? waitLabel : failed ? (zh ? "重新载入图版" : "Reload slide") : (zh ? "放大图版 " : "Enlarge slide ") + caption}
            aria-haspopup={failed || loading ? undefined : "dialog"}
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
              if (loading) return;
              if (failed) { setPlateState("waiting"); return; }
              const box = event.currentTarget.getBoundingClientRect();
              setZoom({
                x: event.detail ? (event.clientX - box.left) / box.width : .5,
                y: event.detail ? (event.clientY - box.top) / box.height : .5,
                level: window.innerWidth < 650 ? 2 : 0,
              });
            }}>
            {failed ? <span>{zh ? "图版未载入，点此重试" : "Slide unavailable. Tap to retry."}</span> :
              <img key={image} src={image} alt={caption} lang="zh" width="1920" height="1080" draggable={false}
                onLoad={() => setPlateState("ready")} onError={() => setPlateState("failed")} />}
            {loading && <ZhenruLoading key={image} message={waitLabel} />}
          </button>
          <div className="zr__artline">
            <span role="status">{failed ? (zh ? "图版未载入" : "Slide unavailable") : loading ? waitLabel : (zh ? "点图放大 ＋" : "Select to enlarge ＋")}</span>
            {page === 10 || page === 20 ? (
              <button type="button" aria-pressed={detail} onClick={() => { setDetail(!detail); setPlateState("waiting"); }}>
                {detail ? (zh ? "回到主图" : "Show main slide") : (zh ? "展开补图" : "Reveal detail")}
              </button>
            ) : <>
              <span className="zr__keys">{zh ? "左右键翻页" : "Use ← → to turn pages"}</span>
              <span className="zr__swipe">{zh ? "左右滑动翻页" : "Swipe to turn pages"}</span>
            </>}
          </div>
        </div>
        <section className="zr__text" aria-label={zh ? "本页讲稿" : "Speaker notes"}>
          <div className="zr__rubric" aria-live="polite" aria-atomic="true">
            <span>{page >= 45 ? (zh ? "附录" : "Appendix") : (zh ? "本页讲稿" : "Notes in Chinese")}</span>
            <span>{folio}</span>
          </div>
          <div className="zr__reading" lang="zh" tabIndex={0} ref={reading}>
            {slide ? <>
              {page > 1 && <h3>{slide.title}</h3>}
              {!zh && highlight && <p lang="en" className="zr__summary">{highlight.summary}</p>}
              {slide.notes && <p>{slide.notes}</p>}
              {slide.source && <p className="zr__source">{slide.source}</p>}
              {slide.links?.map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} ↗</a>
              ))}
            </> : slides === null ?
              <button onClick={retry} type="button">{zh ? "重新载入讲稿" : "Reload notes"} ↻</button> :
              <p role="status">{zh ? "正在加载讲稿…" : "Loading notes…"}</p>}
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
      <nav className="zr__lenses" aria-labelledby={embedded ? "zr-education-lenses" : "zr-project-lenses"}>
        <h3 id={embedded ? "zr-education-lenses" : "zr-project-lenses"}>{zh ? "跨学科选读" : "Reading across disciplines"}</h3>
        {perspectives.map(item => (
          <button type="button" key={item.page} aria-current={item.page === page ? "page" : undefined}
            onClick={() => {
              turn(item.page);
              root.current?.querySelector<HTMLButtonElement>(".zr__plate")?.focus({ preventScroll: true });
            }}>
            <strong>{item[language]}</strong>
            <span>{item.prompt[language]}</span>
            <span className="zr__reference">{zh ? `第 ${pad(item.page)} 页` : `Slide ${pad(item.page)}`} <span aria-hidden="true">↑</span></span>
          </button>
        ))}
      </nav>
      <footer className="zr__links">
        <span>{zh ? "设计理论 · 定性历史研究" : "Design theory · Historical research"}</span>
        <a href={entry.links[1].url} target="_blank" rel="noreferrer">GitHub ↗</a>
      </footer>
      {zoom && <PlateReader title={caption} description={caption} folio={folio} full={image}
        back={zh ? "讲稿" : "Notes"} aspectRatio="16 / 9" crop={zoom} close={() => setZoom(null)} />}
    </div>
  );
}
