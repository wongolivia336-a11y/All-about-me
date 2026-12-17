import { useReaderState } from "./useReaderState";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { ArchiveEntry } from "../data/library";
import { projectText, useLanguage } from "../i18n";
import { PlateReader, type PlateCrop } from "./PlateReader";
import { QiaopiNotes } from "./QiaopiNotes";
import "./Qiaopi.css";
import "./QiaopiEssay.css";

const plates = [
  {
    zh: {
      chapter: "此岸", title: "吾在洋地，志在家乡",
      note: "从新加坡到潮安，在地图上要画好长一道弧。翻过信封来，这段路只有一枚邮戳那么大。",
      process: "地图上，橙线是寄批，蓝线是家里捎来的回批。两端的地名来自档案，弧线把两地连了起来。要追问一封信经过哪家批局，还得翻到下一张。",
      detail: "读信封上的字",
    },
    en: {
      chapter: "Departure", title: "Abroad, with home in mind",
      note: "It takes a long arc to get from Singapore to Chao’an on the map. On the back of an envelope, the journey fits inside a postmark.",
      process: "Orange marks letters sent home and blue marks replies. The arcs connect places named in the records. To find the agency that carried the mail, turn to the second poster.",
      detail: "Read the envelope",
    },
    x: .65, y: .89,
  },
  {
    zh: {
      chapter: "流转", title: "云山阻隔，尺素难通",
      note: "读到中间那排小字，信就到批局了。从新加坡寄到潮安，光是「万益成」这一家的名号，就有三种写法。",
      process: "这幅桑基图，我们横着竖着都排过。把批局一字排开，让线束从上往下流过去，才有了海浪的样子。哪一路的侨批多，哪一束就宽。",
      detail: "细看批局名录",
    },
    en: {
      chapter: "Transit", title: "Across mountains and sea",
      note: "Halfway down the poster, the letter reaches one of the agencies that carried mail and money. In the records from Singapore to Chao’an, we found three versions of a single agency’s name, Wan Yi Cheng.",
      process: "We turned the Sankey diagram on its side and lined up the agencies in a row. As the bands flowed down the page, they began to look like waves. The wider the band, the more records for that route.",
      detail: "Find the agencies",
    },
    x: .27, y: .53,
  },
  {
    zh: {
      chapter: "彼岸", title: "旦夕言念，祈即回家",
      note: "在潮汕等信的，有母亲，有妻子，也有孩子。从一个名字出发，顺着细细的一根线读过去，另一头也是一个名字。",
      process: "到了这一岸，我想换一换天气。想起回南天的潮气，我们把上一张的海浪接成了檐下的雨帘。雨滴起初按年月排，后来每一行都从两个名字开始。",
      detail: "放大这株蒲公英",
    },
    en: {
      chapter: "Arrival", title: "Come home soon",
      note: "Back in Chaoshan, mothers, wives and children waited for the mail. Start at one name and follow a fine thread all the way to another.",
      process: "I wanted the weather to change on this side of the sea. We thought of the damp spring days in southern China and let the waves turn to rain dripping from the eaves. At first we arranged the drops by month. Now each row begins with two names, the writer’s and the reader’s.",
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
  const [reader, setReader] = useReaderState<PlateCrop & { fromNotes?: boolean; index?: number }>("qiaopi");
  const gallery = useRef<HTMLDivElement>(null);
  const plate = plates[page][language];
  const readerPage = reader?.index ?? page;
  const openPlate = plates[readerPage][language];
  const notes = useRef<HTMLDivElement>(null);

  function visitNote(index: number) {
    const note = notes.current?.querySelectorAll<HTMLElement>(".qp-note")[index];
    note?.scrollIntoView({ block: "start" });
    note?.focus({ preventScroll: true });
  }

  // The same three prints become a native snap strip when space runs out.
  function centre(index: number) {
    const strip = gallery.current;
    if (!strip) return;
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
      index,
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
          <p className="qp__authors">{zh ? "于亚倩　王心蕊" : "Yu Yaqian & Olivia Wong"} · {entry.year}</p>
        </div>
        <p className="qp__lead">{zh
          ? "潮汕人下南洋，把家书和家用一同寄回来。这样一封信，叫侨批。"
          : "When people left Chaoshan for Southeast Asia, they sent money home with their letters. The two travelled together as a qiaopi."}</p>
      </div>

      <div className="qp-direction">
        <p>{zh ? "看完《给阿嬷的情书》，我想把回家的路排成三幕。亚倩和我一起设计，我负责推进叙事和版式。" : "After watching Dear You, I wanted to lay out the journey home in three acts. Yaqian and I designed the posters together. I led the narrative and layout."}</p>
        <span>{zh ? "南洋　→　批局　→　潮汕家人" : "Southeast Asia → Agency → Family in Chaoshan"}</span>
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

      <div className="qp__chapters" role="group" aria-label={zh ? "分章读图" : "Read by chapter"}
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
          <p>{plate.process}</p>
          <div className="qp-jumps">
            <button className="qp-see" type="button" onClick={() => visitNote(page)}>{zh ? "读这一幕的手记" : "Read the design notes"} ↓</button>
            {page !== 2 && <button className="qp-see" type="button" onClick={() => visitNote(2)}>{zh ? "看同一场雨的两种排法" : "Compare the rain layouts"} ↓</button>}
          </div>
        </div>
        <button className="qp__detail" type="button" aria-haspopup="dialog" onClick={() => setReader({
          fromNotes: true, index: page, x: plates[page].x, y: plates[page].y, level: window.innerWidth < 650 ? 3 : page === 2 ? 2 : 1,
        })}>
          <span><img alt="" draggable={false} src={poster(page)} style={{ transform: `translate(${-plates[page].x * 100}%, ${-plates[page].y * 100}%)` }} /></span>
          {plate.detail} <i aria-hidden="true">＋</i>
        </button>
      </div>
      <div ref={notes}>
        <QiaopiNotes zh={zh} open={(index, x, y, level) => setReader({ index, x, y, level, fromNotes: true })}
          visit={visitNote} first={() => {
            turn(0);
            gallery.current?.scrollIntoView({ block: "start" });
            gallery.current?.querySelector("button")?.focus({ preventScroll: true });
          }} />
      </div>
      <div className="qp__credits">
        <p>{zh ? "王心蕊 · 叙事编排与版式设计" : "Olivia Wong · Narrative direction and layout"}</p>
        {entry.links.map((link, i) => <a href={link.url} key={link.url} target="_blank" rel="noreferrer">{project.links[i]} ↗</a>)}
      </div>

      {reader && <PlateReader
        title={openPlate.title} description={openPlate.note} folio={`0${readerPage + 1} / 03`}
        back={reader.fromNotes ? (zh ? "手记" : "Notes") : (zh ? "三联图" : "All plates")}
        preview={poster(readerPage)} full={`/portfolio/qiaopi/detail-${readerPage + 1}.jpg`}
        aspectRatio="3179 / 4494" crop={reader} close={() => setReader(null)}
      />}
    </div>
  );
}
