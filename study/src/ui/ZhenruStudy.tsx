import { useReaderState } from "./useReaderState";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ArchiveEntry } from "../data/library";
import { useLanguage } from "../i18n";
import { PlateReader, type PlateCrop } from "./PlateReader";
import { ProjectLink } from "./ProjectLink";
import { ZhenruLoading } from "./ZhenruLoading";
import "./ZhenruStudy.css";
import "./ZhenruEssay.css";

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

// Crops retain the lecture's own pixel coordinates so the marks stay on the
// two peaks even when the page is scaled. The lecture files remain untouched.
function HallEssay({ zh, visit }: { zh: boolean; visit: (page: number) => void }) {
  const [marks, setMarks] = useState(true);
  const [bay, setBay] = useState(0);
  const t = (cn: string, en: string) => zh ? cn : en;
  const ref = (n: number, cn: string, en: string) =>
    <button className="hall-ref" type="button" onClick={() => visit(n)}>
      <b>{pad(n)}</b> {t(cn, en)} <span aria-hidden="true">↓</span>
    </button>;
  const scan = (n: number) =>
    <image href={directory + "/" + pad(n) + ".webp?original"} width="1920" height="1080" />;
  return <article className="hall-essay" aria-label={t("真如寺读图札记", "Reading the hall")}>
    <div className="hall-strip">
      <span>{t("上海 · 真如寺大殿", "Zhenru Temple, Shanghai")}</span>
      {ref(1, "阅读原讲稿 · 49 页", "Original lecture · 49 slides")}
    </div>

    <section className="hall-roof">
      <div>
        <svg className="hall-photo" viewBox="113 342 952 598" role="img" aria-label={t("从殿内仰望梁架", "Looking up into the hall’s timber frame")}>
          {scan(27)}
        </svg>
        <small>{t("图 01　《共同的遗产》图 6-21，讲稿第 27 页局部", "Fig. 01　A Shared Heritage, fig. 6-21. Detail from slide 27.")}</small>
      </div>
      <div className="hall-copy">
        <h3>{t("我该把屋脊放在哪儿？", "Where should I put the ridge?")}</h3>
        <p>{t("我原想给真如寺做一个三维展示。对着修缮剖面图建到屋顶，才发现，站在佛前抬头看见的顶心，和从殿外看见的正脊，落在了两个位置。", "I set out to build a 3D model of the hall. When I reached the roof in the restoration drawings, the peak I remembered above the Buddha and the ridge I could see outside landed in different places.")}</p>
        <p>{t("会不会只是人没站正？把视线换成剖面，沿两处顶点各落一条竖线。即使去掉透视，它们依然错开。", "Was I standing off centre? In section, I dropped a vertical line from each peak. Even without perspective the two lines stay apart.")}</p>
        {ref(26, "对照修缮前实测与修缮设计", "Compare the survey and restoration plan")}
      </div>
    </section>

    <section className="hall-section">
      <figure>
        <svg viewBox="185 350 880 565" role="img" aria-label={t("正脊偏左，局部顶心偏右，北半坡与大屋面共用", "The interior peak lies to the right of the main ridge. The two roofs share the northern slope.")}>
          {scan(29)}
          {marks && <g fontSize={zh ? 26 : 23} fontWeight="600">
            <path d="M626 436V882 M694 541V882" strokeDasharray="7 7" strokeWidth="2.5" stroke="#3f675f" />
            <path d="M694 548 780 611 920 685" stroke="#15746f" strokeWidth="15" opacity=".6" fill="none" />
            <path d="M626 447 550 389H344" fill="none" stroke="#30584e" strokeWidth="2" />
            <circle cx="626" cy="447" r="10" fill="#30584e" />
            <text x="344" y="380" fill="#30584e">{t("主体正脊", "Main ridge")}</text>
            <path d="M694 547 781 423H980" fill="none" stroke="#943b29" strokeWidth="2" />
            <circle cx="694" cy="547" r="10" fill="#943b29" />
            <text x="781" y="413" fill="#943b29">{t("局部顶心", "Interior peak")}</text>
          </g>}
        </svg>
        <figcaption>
          <small>{t("图 02　据刘敦桢《真如寺正殿》重绘，竖线与色标为本页加注。", "Fig. 02　Redrawn after Liu Dunzhen. Guide lines and colour marks added here.")}</small>
          <button type="button" aria-pressed={marks} onClick={() => setMarks(!marks)}>{marks ? t("收起标注", "Hide marks") : t("显示标注", "Show marks")}</button>
        </figcaption>
      </figure>
      <div className="hall-copy">
        <h3>{t("只另搭了半个坡", "Half a roof")}</h3>
        <p>{t("沿着红线，从南侧前金柱往上走。木匠用复水椽和望砖另搭出前半坡。越过小屋顶的脊檩，青色标出的北半坡便借用了大屋面。人在下面，仍能看见一个完整的「人」字。", "Follow the red line up from the front column. The builders added rafters and tiles on the southern side. Beyond the small ridge, the northern slope, marked in green, borrows the main roof. From below you see a complete gable.")}</p>
        <svg viewBox="98 360 1000 251" role="img" aria-label={t("讲稿第 28 页引用的刘敦桢调查文字局部", "Detail of Liu Dunzhen’s survey as quoted on slide 28")}>{scan(28)}</svg>
        <small>{t("据讲稿引 1951 年调查，《真如寺志》重印第 127 页。", "1951 survey as cited in the lecture. Zhenru Temple Gazetteer, p. 127.")}</small>
        <div className="hall-refs">{ref(28, "调查文字", "Survey")}{ref(29, "屋顶剖面", "Section")}</div>
      </div>
    </section>

    <section className="hall-timber">
      <div className="hall-strip"><span>{t("前槽 · 轩平基转角", "Front aisle · corner bracket")}</span>{ref(33, "跨间木构", "The timber")}</div>
      <h3>{t("一根木头，到了隔壁又有了一个名字。", "One timber has a second job next door.")}</h3>
      <div className="hall-pair">
        <figure>
          <svg viewBox="239 509 290 410" role="img" aria-label={t("讲稿第 38 页墨书图版局部", "Ink inscriptions reproduced on slide 38")}>{scan(38)}</svg>
          <figcaption><small>{t("墨书图版局部", "Inscription plate, detail")}</small></figcaption>
        </figure>
        <div className="hall-copy">
          <small>{t("第 37 则墨书　｜　位置", "Inscription 37　/　Location")}</small>
          <blockquote lang="zh">轩平基角弟三、前今东一大柱上</blockquote>
          <p>{t("「弟三」指层序，「前今东一大柱上」指向东侧前金柱。照这几个字，我能把六分头放回明间的转角。至于木头的另一头，墨书没有交代。", "The mark gives a sequence, “third”, and a place above the eastern front column. That puts the timber at the corner of the central bay. It tells me nothing about the far end.")}</p>
          {ref(38, "核对墨书", "Read the inscription")}
        </div>
        <div className="hall-copy">
          <small>{t("1966 年报告　｜　作用", "1966 report　/　Function")}</small>
          <blockquote lang="zh">后尾伸至金柱外，为次间斗栱一衬方头。</blockquote>
          <p>{t("沿着报告里的「后尾」读下去，木料越过了分隔两间的柱位。它在明间是第三跳六分头，伸出去的部分又托住了次间的斗栱。", "The report follows the tail past the column dividing the bays. The third projecting member of the central bracket also serves as a support in the adjoining bracket set.")}</p>
          <small>{t("两处均据讲稿转引《真如寺志》第 132–133 页。", "Both passages are quoted via the lecture, Gazetteer, pp. 132–133.")}</small>
        </div>
      </div>
    </section>

    <section className="hall-record">
      <div className="hall-copy">
        <small>{t("数字化记录提案　/　六分头", "Proposed catalogue entry　/　Liufentou")}</small>
        <h3>{t("建一次，从两间都能找到。", "Model it once. Find it from either bay.")}</h3>
        <p>{t("如果按开间各建一份，同一块木料便会被算两次。我想让两个位置指向同一个构件，把墨书和调查出处一起挂在它名下。", "Making a copy in each bay would count the timber twice. I would link both positions to a single object, keeping the inscription and survey references together.")}</p>
        {ref(41, "查看记录提案", "Recording proposal")}
      </div>
      <div className="hall-model">
        <div role="group" aria-label={t("从哪一间查找", "Look up by bay")}>
          {[t("明间 · 第三跳", "Central · third projection"), t("次间 · 衬方头", "Side · bracket support")].map((name, i) =>
            <button key={name} type="button" aria-pressed={bay === i} onClick={() => setBay(i)}>{name}</button>)}
        </div>
        <svg viewBox="0 0 560 127" aria-hidden="true">
          <path d="M268 5H292V121H268Z" fill="#bfb8a4" />
          <path d="M20 66V35H526L540 49V77H35Z" fill="#7d3825" />
          <path d="M20 35H526L540 49H35Z" fill="#d0896c" />
          <path d="M35 49H540V77H35Z" fill="#ab4732" />
          <path d="M35 93H253M307 93H540" stroke="#baa890" strokeWidth="2" strokeDasharray="3 6" />
          <path d={bay ? "M428 7V104L419 95M428 104L437 95" : "M137 7V104L128 95M137 104L146 95"} stroke="#24534e" strokeWidth="3" fill="none" />
        </svg>
        <output>{t("六分头 · 同一构件", "Liufentou · one timber")}　/　{bay ? t("后尾在次间", "Tail in the side bay") : t("前端在明间", "Head in the central bay")}</output>
        <small>{t("据第 33、41 页重画的关系示意。榫卯做法与尺寸仍须实测。", "Diagram after slides 33 and 41. Joint details and dimensions require a survey.")}</small>
      </div>
    </section>
    <div className="hall-limit">
      <p>{t("还得回到图纸。修缮前的实测图和修缮设计图记录了不同阶段。拿同一张图建模再比对，只能检验我读图是否一致。要确认哪一段木料留到了今天，还得逐件核对修缮记录。", "The pre-restoration survey and the restoration design show different stages. A model that matches its source drawing checks my reading of that drawing. To establish which pieces survive, I still need the repair history of each timber.")}</p>
      <div className="hall-refs">{ref(43, "论文提纲", "Paper outline")}{ref(49, "物证索引", "Sources")}</div>
    </div>
  </article>;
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

  function visit(n: number) {
    turn(n);
    const frame = root.current?.closest<HTMLElement>(".archive__project-detail");
    const spread = root.current?.querySelector(".zr__highlights");
    if (frame && spread) {
      const top = frame.querySelector(".archive__project-toolbar")?.getBoundingClientRect().bottom ?? frame.getBoundingClientRect().top;
      frame.scrollTop += spread.getBoundingClientRect().top - top;
      root.current?.querySelector<HTMLButtonElement>(".zr__plate")?.focus({ preventScroll: true });
    }
  }

  useEffect(() => {
    // ProjectDetail receives focus on entry, before the first control does.
    const frame = root.current?.closest<HTMLElement>(".archive__project-detail, .quick-read-page");
    function navigate(event: KeyboardEvent) {
      if (zoom || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
      if (event.target instanceof Node && event.target !== frame && !root.current?.contains(event.target)) return;
      if (event.target instanceof Element && event.target.closest(".hall-essay")) return;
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
      {!embedded && <HallEssay zh={zh} visit={visit} />}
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
            {loading && <ZhenruLoading key={"loading-" + image} message={waitLabel} />}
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
