import { Activity, useLayoutEffect, useRef, useState } from "react";
import type { ArchiveEntry } from "../data/library";
import { projectText, useLanguage } from "../i18n";
import { QiaopiNotes } from "./QiaopiNotes";
import "./Qiaopi.css";

const plates = [
  {
    zh: {
      chapter: "此岸", title: "吾在洋地，志在家乡",
      note: "橙线是寄批，蓝线是回批。地图上横过海的一道弧线，落在信封上，只有一枚邮戳那么大。",
      process: "起初，地理、批局、金额和长期通信各占一个选题。我把三张展板沿着一封信的去向来排。第一张，是我们画的南洋地图。",
      detail: "看信封上的字",
    },
    en: {
      chapter: "Departure", title: "Abroad, with home in mind",
      note: "Orange for letters home, blue for replies. On the map, a line spans the sea. On the envelope, the journey fits inside a postmark.",
      process: "We started with four subjects. I laid out the story in three acts, following a letter home. It begins on our map of Southeast Asia.",
      detail: "Read the envelope",
    },
    x: .65, y: .89,
  },
  {
    zh: {
      chapter: "流转", title: "云山阻隔，尺素难通",
      note: "从寄出地往下读，先遇到一排密密的名字。那是批局，经手家书，也把钱捎回去。",
      process: "桑基图横着、竖着，我们都排过。最后让线束从上往下穿过批局。侨批多的地方，线便宽一些，远看像海浪。",
      detail: "沿途经过哪些批局",
    },
    en: {
      chapter: "Transit", title: "Across mountains and sea",
      note: "Now follow a letter home. Between its point of origin and its destination lies a row of names, the agencies that carried it.",
      process: "We tried the Sankey diagram in both directions. In the vertical layout, the bands swell like waves as they pass through the agencies. Their widths reflect record counts.",
      detail: "Find the agencies",
    },
    x: .27, y: .53,
  },
  {
    zh: {
      chapter: "彼岸", title: "旦夕言念，祈即回家",
      note: "到了潮汕，等信的是母亲、妻子、孩子。我们把这些牵挂画成一株株蒲公英。我喜欢顺着一根细线读过去，另一头也是一个名字。",
      process: "到了彼岸，我想换一种天气。想起回南天的潮气，我们把南洋的海浪接成了潮汕檐下的雨。雨滴起初按年月排，后来每一行都从两个名字开始。",
      detail: "看陈秋福的蒲公英",
    },
    en: {
      chapter: "Arrival", title: "Come home soon",
      note: "In Chaoshan, mothers, wives and children waited for letters. We drew these connections as dandelions. I like following a fine line out from the centre and finding another name at the end.",
      process: "I wanted the weather to change on the far shore. We thought of the damp days of spring in southern China. Waves became rain under the eaves, first arranged by month, then by pair.",
      detail: "Chen Qiufu’s dandelion",
    },
    x: .18, y: .795,
  },
];

const scales = [1, 1.6, 2.5, 4, 6];

type Crop = { x: number; y: number; level: number; fromNotes?: boolean };

function PlateReader({ page, close, crop }: { page: number; close: () => void; crop: Crop }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const plate = plates[page];
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [level, setLevel] = useState(crop.level);
  const [failed, setFailed] = useState(false);
  const anchor = useRef({ x: crop.x, y: crop.y });
  const full = `/portfolio/qiaopi/detail-${page + 1}.jpg`;

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  useLayoutEffect(() => {
    const box = frame.current!;
    box.scrollLeft = box.scrollWidth * anchor.current.x - box.clientWidth / 2;
    box.scrollTop = box.scrollHeight * anchor.current.y - box.clientHeight / 2;
  }, [level]);

  function zoom(step: number) {
    const box = frame.current!;
    anchor.current = {
      x: (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth,
      y: (box.scrollTop + box.clientHeight / 2) / box.scrollHeight,
    };
    setLevel(Math.max(0, Math.min(scales.length - 1, level + step)));
  }

  return (
    <dialog ref={dialog} className="qp-reader" aria-label={plate[language].title}
      onCancel={(e) => { e.preventDefault(); e.stopPropagation(); close(); }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") { e.preventDefault(); close(); }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === "+" || e.key === "=") zoom(1);
        if (e.key === "-") zoom(-1);
      }}>
      <div className="qp-reader__bar">
        <button type="button" onClick={close}>← {crop.fromNotes ? (zh ? "手记" : "Notes") : (zh ? "三联图" : "All plates")}</button>
        <span>0{page + 1} / 03</span>
        <button type="button" aria-label={zh ? "缩小" : "Zoom out"} disabled={!level} onClick={() => zoom(-1)}>−</button>
        <output>{Math.round(scales[level] * 100)}%</output>
        <button type="button" aria-label={zh ? "放大" : "Zoom in"} disabled={level === scales.length - 1} onClick={() => zoom(1)}>+</button>
        <a href={full} target="_blank" rel="noreferrer">{zh ? "原图" : "Full size"} ↗</a>
      </div>
      {failed && <p role="status">{zh ? "高清图暂时打不开，先看预览。" : "Showing a preview. Full size is unavailable."}</p>}
      <div ref={frame} className="qp-reader__view" tabIndex={0} role="region" aria-label={plate[language].note}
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
        <div className="qp-reader__paper" style={{ width: scales[level] * 100 + "%" }}>
          <img src={`/portfolio/qiaopi/page-${page + 1}.jpg`} alt="" draggable={false} />
          {!failed && <img src={full} alt={plate[language].title} draggable={false} onError={() => setFailed(true)} />}
        </div>
      </div>
    </dialog>
  );
}

export function Qiaopi({ entry }: { entry: ArchiveEntry }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const [page, setPage] = useState(0);
  const [notes, setNotes] = useState(false);
  const leaf = useRef<HTMLDivElement>(null);
  const [reader, setReader] = useState<Crop | null>(null);

  function readPage(index: number) {
    setPage(index);
    if (window.innerWidth <= 700) leaf.current?.scrollIntoView({ block: "start" });
  }

  const plate = plates[page][language];
  const project = projectText(entry, language);
  const enlarge = zh ? "放大展板" : "Enlarge poster";
  return (
    <div className="qp">
      <div className="qp__intro">
        <p className="qp__edition">{zh ? "侨批档案  /  数据可视化" : "QIAOPI  /  DATA VISUALIZATION"} · {entry.year}</p>
        <h2 id="project-detail-title">{project.title}</h2>
        <p className="qp__authors">
          <span lang="zh">于亚倩　王心蕊</span>
          <span>{zh ? "我负责叙事编排与版式设计" : "My role · Layout and narrative direction"}</span>
        </p>
        <p className="qp__lead">{notes ? (
          zh ? "灵感来自《给阿嬷的情书》。跟着一封侨批回家，故事就得从南洋讲起。" :
            "The film Dear You gave us a starting point. Follow a letter home, and the story begins in Southeast Asia."
        ) : zh
          ? <>侨批是一封家书，也是一笔汇款。<br />人从潮汕去了南洋，信和钱却往回走。</>
          : "A qiaopi carried a letter and a remittance. People left Chaoshan for Southeast Asia. Their words and money made the journey home."}</p>
      </div>
      <div className="qp__list" role="group" aria-label={zh ? "选择展板" : "Choose a poster"}>
        {plates.map((item, i) => (
          <button key={i} type="button" aria-pressed={page === i} onClick={() => setPage(i)}>
            <span>0{i + 1}</span>
            <span><small>{item[language].chapter}</small>{item[language].title}</span>
            <i aria-hidden="true">→</i>
          </button>
        ))}
      </div>
      <div className="qp__caption" aria-live="polite">
        <p>{notes ? plate.process : plate.note}</p>
        <button type="button" aria-haspopup="dialog" onClick={() => setReader({
          fromNotes: notes, x: plates[page].x, y: plates[page].y, level: window.innerWidth < 650 ? 3 : page === 2 ? 2 : 1,
        })}>
          {plate.detail} <span aria-hidden="true">↗</span>
        </button>
        {entry.links.map((link, i) => <a href={link.url} key={link.url} target="_blank" rel="noreferrer">{project.links[i]} ↗</a>)}
      </div>
      <div className="qp__leaf" ref={leaf}>
        <div className="qp__switch" role="group" aria-label={zh ? "阅读方式" : "Reading mode"}>
          <button type="button" aria-pressed={!notes} onClick={() => setNotes(false)}>{zh ? "看展板" : "Poster"}</button>
          <button type="button" aria-pressed={notes} onClick={() => setNotes(true)}>{zh ? "推演手记" : "Process notes"}</button>
        </div>
        {/* Keep the selected year or grouping while comparing the original poster. */}
        <Activity mode={notes ? "visible" : "hidden"}>
          <QiaopiNotes page={page} zh={zh} next={() => readPage((page + 1) % plates.length)} />
        </Activity>
        {!notes && (
          <button className="qp__print" type="button" aria-label={enlarge + " · " + plate.title} aria-haspopup="dialog"
            onClick={(e) => {
              const rect = e.currentTarget.querySelector("img")!.getBoundingClientRect();
              // Keep the tapped region under the reader's centre on a small screen.
              const hit = e.detail > 0 && e.clientY >= rect.top && e.clientY <= rect.bottom;
              setReader({
                x: hit ? (e.clientX - rect.left) / rect.width : .5,
                y: hit ? (e.clientY - rect.top) / rect.height : 0,
                level: window.innerWidth < 650 ? 2 : 0,
              });
            }}>
            <img key={page} alt={plate.title} width="1062" height="1500" src={`/portfolio/qiaopi/page-${page + 1}.jpg`} />
            <span>0{page + 1} / 03 <b>{enlarge} ＋</b></span>
          </button>
        )}
      </div>
      {reader && <PlateReader page={page} crop={reader} close={() => setReader(null)} />}
    </div>
  );
}
