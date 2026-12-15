import { useReaderState } from "./useReaderState";
import { Activity, useEffect, useRef, useState, type MouseEvent } from "react";
import type { ArchiveEntry } from "../data/library";
import { projectText, useLanguage } from "../i18n";
import { PlateReader, type PlateCrop } from "./PlateReader";
import { QiaopiNotes } from "./QiaopiNotes";
import "./Qiaopi.css";

const plates = [
  {
    zh: {
      chapter: "此岸", title: "吾在洋地，志在家乡",
      note: "在地图上，从新加坡回潮安，要画一道很长的弧。翻到信封背面，同一段路只占一枚邮戳的位置。",
      process: "看完《给阿嬷的情书》，我们想跟着一封信走。我把三张图沿它回家的路排开。第一张画南洋，橙线是寄批，蓝线是回批。",
      detail: "读信封上的字",
    },
    en: {
      chapter: "Departure", title: "Abroad, with home in mind",
      note: "It takes a long arc to get from Singapore to Chao’an on the map. On the back of an envelope, the journey fits inside a postmark.",
      process: "After watching Dear You, we wanted to follow a letter home. I arranged the three posters along its route. On our first map, orange lines carry letters home and blue lines trace replies.",
      detail: "Read the envelope",
    },
    x: .65, y: .89,
  },
  {
    zh: {
      chapter: "流转", title: "云山阻隔，尺素难通",
      note: "中间那排小字是批局的名字。翻到从新加坡寄往潮安的记录，光是「万益成」这一家，就有三种写法。",
      process: "桑基图横着、竖着，我们都排过。最后让线束从上往下穿过批局。侨批多的地方，线便宽一些，远看像海浪。",
      detail: "细看批局名录",
    },
    en: {
      chapter: "Transit", title: "Across mountains and sea",
      note: "The small names halfway down the poster belong to remittance agencies. In the records from Singapore to Chao’an, one agency, Wan Yi Cheng, appears under three names.",
      process: "We tried the Sankey diagram both ways. Turned vertically, its bands began to look like waves. A wider band means more records.",
      detail: "Find the agencies",
    },
    x: .27, y: .53,
  },
  {
    zh: {
      chapter: "彼岸", title: "旦夕言念，祈即回家",
      note: "到了潮汕，等信的是母亲、妻子、孩子。我喜欢把这些关系画成蒲公英，顺着一根细线读过去，另一头也是一个名字。",
      process: "我想让人感觉到，已经换了地方。想起回南天的潮气，我们把海浪接成了檐下的雨。雨滴起初按年月排，后来每一行都从两个名字开始。",
      detail: "放大这株蒲公英",
    },
    en: {
      chapter: "Arrival", title: "Come home soon",
      note: "In Chaoshan, mothers, wives and children waited for letters. I liked drawing the family ties as dandelions. Follow a single thread and you find another name.",
      process: "I wanted the weather to change on the far shore. We thought of the damp spring days in southern China. Waves became rain under the eaves, first arranged by month, then by pair.",
      detail: "Explore the family ties",
    },
    x: .18, y: .795,
  },
];

const poster = (page: number) => `/portfolio/qiaopi/page-${page + 1}.jpg`;

export function Qiaopi({ entry }: { entry: ArchiveEntry }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const project = projectText(entry, language);
  const [page, setPage] = useState(0);
  const [reader, setReader] = useReaderState<PlateCrop & { fromNotes?: boolean }>("qiaopi");
  const gallery = useRef<HTMLDivElement>(null);
  const chapters = useRef<HTMLDivElement>(null);
  const plate = plates[page][language];

  // The same three prints become a native snap strip when space runs out.
  function centre(index: number) {
    const strip = gallery.current!;
    const offset = (strip.scrollWidth - strip.clientWidth) / (plates.length - 1);
    if (offset > 0) strip.scrollLeft = offset * index;
  }

  function turn(index: number) {
    centre(index);
    setPage(index);
  }

  useEffect(() => {
    const strip = gallery.current!;
    let width = strip.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width !== strip.clientWidth) {
        width = strip.clientWidth;
        centre(page);
      }
    });
    observer.observe(strip);
    return () => observer.disconnect();
  }, [page]);

  function enlarge(e: MouseEvent<HTMLButtonElement>, index: number) {
    const strip = gallery.current!;
    if (index !== page && strip.scrollWidth > strip.clientWidth && e.detail > 0) {
      turn(index);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const hit = e.detail > 0 && !(e.target as HTMLElement).closest(".qp__loupe");
    turn(index);
    setReader({
      x: hit ? (e.clientX - rect.left) / rect.width : .5,
      y: hit ? (e.clientY - rect.top) / rect.height : 0,
      level: window.innerWidth < 650 ? 2 : 0,
    });
  }

  return (
    <div className="qp">
      <div className="qp__intro">
        <div>
          <h2 id="project-detail-title">{project.title}</h2>
          <p className="qp__authors"><span lang="zh">于亚倩　王心蕊</span> · {entry.year}</p>
        </div>
        <p className="qp__lead">{zh
          ? "人从潮汕去了南洋。家书和汇款一起寄回来，叫做侨批。"
          : "People left Chaoshan for Southeast Asia. A qiaopi carried a letter and money home."}</p>
      </div>

      <div className="qp__gallery" ref={gallery} onScroll={e => {
        const strip = e.currentTarget;
        const range = strip.scrollWidth - strip.clientWidth;
        if (range > 0) setPage(Math.round(Math.max(0, Math.min(1, strip.scrollLeft / range)) * (plates.length - 1)));
      }}>
        {plates.map((item, i) => (
          <button className="qp__print" key={i} type="button" aria-haspopup="dialog"
            aria-label={(zh ? "放大展板 · " : "Enlarge poster · ") + item[language].title}
            onClick={event => enlarge(event, i)}>
            <img alt={item[language].title} draggable={false} width="1062" height="1500" src={poster(i)} />
            <span className="qp__loupe" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <circle cx="8" cy="8" r="6" /><path d="M8 5.5v5M5.5 8h5M12.5 12.5l5 5" />
              </svg>
            </span>
          </button>
        ))}
      </div>

      <div className="qp__chapters" ref={chapters} role="group" aria-label={zh ? "分章读图" : "Read by chapter"}
        onKeyDown={e => {
          if (e.altKey || e.ctrlKey || e.metaKey || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
          e.preventDefault();
          const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
          const index = (buttons.indexOf(e.target as HTMLButtonElement) + (e.key === "ArrowRight" ? 1 : -1) + plates.length) % plates.length;
          turn(index);
          buttons[index].focus({ preventScroll: true });
        }}>
        {plates.map((item, i) => (
          <button key={i} type="button" aria-pressed={page === i} onClick={() => turn(i)}>
            <span aria-hidden="true">0{i + 1}</span>{item[language].chapter}
          </button>
        ))}
      </div>

      <div className="qp__reading">
        <div className="qp__caption">
          <h3 aria-live="polite">{plate.title}</h3>
          <p>{plate.note}</p>
          <button className="qp__detail" type="button" aria-haspopup="dialog" onClick={() => setReader({
            fromNotes: true, x: plates[page].x, y: plates[page].y, level: window.innerWidth < 650 ? 3 : page === 2 ? 2 : 1,
          })}>
            <span><img alt="" draggable={false} src={poster(page)} style={{ transform: `translate(${-plates[page].x * 100}%, ${-plates[page].y * 100}%)` }} /></span>
            {plate.detail} <i aria-hidden="true">＋</i>
          </button>
          <p>{plate.process}</p>
        </div>
        {plates.map((_, i) => (
          <Activity key={i} mode={page === i ? "visible" : "hidden"}>
            <QiaopiNotes page={i} zh={zh} next={() => {
              turn((i + 1) % plates.length);
              chapters.current?.scrollIntoView({ block: "start" });
              chapters.current?.querySelectorAll("button")[(i + 1) % plates.length].focus({ preventScroll: true });
            }} />
          </Activity>
        ))}
      </div>
      <div className="qp__credits">
        <p>{zh ? "王心蕊 · 叙事编排与版式设计" : "Olivia Wong · Narrative direction and layout"}</p>
        {entry.links.map((link, i) => <a href={link.url} key={link.url} target="_blank" rel="noreferrer">{project.links[i]} ↗</a>)}
      </div>

      {reader && <PlateReader
        title={plate.title} description={plate.note} folio={`0${page + 1} / 03`}
        back={reader.fromNotes ? (zh ? "手记" : "Notes") : (zh ? "三联图" : "All plates")}
        preview={poster(page)} full={`/portfolio/qiaopi/detail-${page + 1}.jpg`}
        aspectRatio="3179 / 4494" crop={reader} close={() => setReader(null)}
      />}
    </div>
  );
}
