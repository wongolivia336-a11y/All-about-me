import { useLayoutEffect, useRef, useState } from "react";
import type { ArchiveEntry } from "../data/library";
import { projectText, useLanguage } from "../i18n";
import "./Qiaopi.css";

const plates = [
  {
    zh: {
      title: "吾在洋地，志在家乡",
      note: "橙线是寄批，蓝线是回批。地图上横过海的一道弧线，落在信封上，只有一枚邮戳那么大。",
      detail: "看信封上的字",
    },
    en: {
      title: "Abroad, with home in mind",
      note: "Orange for letters home, blue for replies. On the map, a line spans the sea. On the envelope, the journey fits inside a postmark.",
      detail: "Read the envelope",
    },
    x: .65, y: .89,
  },
  {
    zh: {
      title: "云山阻隔，尺素难通",
      note: "这回，沿着一条线往家走。从寄出地到收批县，中间密密的一排名字，是经手这些家书的批局。",
      detail: "沿途经过哪些批局",
    },
    en: {
      title: "Across mountains and sea",
      note: "Now follow a letter home. Between its point of origin and its destination lies a row of names, the agencies that carried it.",
      detail: "Find the agencies",
    },
    x: .27, y: .53,
  },
  {
    zh: {
      title: "旦夕言念，祈即回家",
      note: "把地图上的地名换成人名。有人年复一年写给同一个人，也有一个名字，牵出一大家子。",
      detail: "看谁给谁写信",
    },
    en: {
      title: "Come home soon",
      note: "Place names give way to people. Some wrote to the same person for years. Other letters trace the branches of a whole family.",
      detail: "See who wrote to whom",
    },
    x: .50, y: .82,
  },
];

const scales = [1, 1.6, 2.5, 4, 6];

type Crop = { x: number; y: number; level: number };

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
        <button type="button" onClick={close}>← {zh ? "三联图" : "All plates"}</button>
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
  const [reader, setReader] = useState<Crop | null>(null);
  const plate = plates[page][language];
  const project = projectText(entry, language);
  const enlarge = zh ? "放大展板" : "Enlarge poster";
  return (
    <div className="qp">
      <div className="qp__intro">
        <p className="qp__edition">{zh ? "侨批档案  /  数据可视化" : "QIAOPI  /  DATA VISUALIZATION"} · {entry.year}</p>
        <h2 id="project-detail-title">{project.title}</h2>
        <p className="qp__authors" lang="zh">于亚倩　王心蕊</p>
        <p className="qp__lead">{zh
          ? <>侨批是一封家书，也是一笔汇款。<br />人从潮汕去了南洋，信和钱却往回走。</>
          : "A qiaopi carried a letter and a remittance. People left Chaoshan for Southeast Asia. Their words and money made the journey home."}</p>
      </div>
      <div className="qp__list" role="group" aria-label={zh ? "选择展板" : "Choose a poster"}>
        {plates.map((item, i) => (
          <button key={i} type="button" aria-pressed={page === i} onClick={() => setPage(i)}>
            <span>0{i + 1}</span>
            <span>{item[language].title}</span>
            <i aria-hidden="true">→</i>
          </button>
        ))}
      </div>
      <div className="qp__caption" aria-live="polite">
        <p>{plate.note}</p>
        <button type="button" aria-haspopup="dialog" onClick={() => setReader({
          x: plates[page].x, y: plates[page].y, level: window.innerWidth < 650 ? 3 : 1,
        })}>
          {plate.detail} <span aria-hidden="true">↗</span>
        </button>
        {entry.links.map((link, i) => <a href={link.url} key={link.url} target="_blank" rel="noreferrer">{project.links[i]} ↗</a>)}
      </div>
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
      {reader && <PlateReader page={page} crop={reader} close={() => setReader(null)} />}
    </div>
  );
}
