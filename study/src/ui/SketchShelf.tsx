import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../i18n";
import { RoomSheet } from "./Panel";
import { tactileFeedback } from "../interaction/tactile";
import "./SketchShelf.css";

const notebooks = [
  { name: ["人物原稿", "Portraits"], credit: ["王心蕊原稿", "Original by Olivia Wong"], pages: [
    { id: "blue-1", title: ["三个人，三种目光", "Three ways of looking"], detail: ["左边的长发，正中的螺旋耳坠，右边松开的领带。", "Long hair, a spiral earring, a loosened tie."] },
    { id: "blue-2", title: ["翻起的衣领", "Collar turned up"], detail: ["从竖起的头发一路画到袖口的格子。", "From the spiky hair down to the crosshatching on the sleeve."] },
    { id: "blue-3", title: ["正面", "Looking straight ahead"], detail: ["眼睛画得很密，衣服只留一圈轮廓。", "Fine hatching around the eyes, just an outline for the jacket."] },
  ] },
  { name: ["延伸练习", "Studies"], credit: ["AI 辅助习作", "AI-assisted study"], pages: [
    { id: "jobs", title: ["乔布斯，停顿", "Steve Jobs, mid-thought"], detail: ["沿用原稿的蓝线，试画指节、镜框和下巴之间的空隙。", "A study of the gaps between knuckles, wire frames and chin, in the blue of the originals."] },
    { id: "desk", title: ["借猫半张书桌", "Half a desk for the cat"], detail: ["把房间里的电脑、书和杯子挪一挪，给多米腾个位置。", "The computer, the books and the cup have shuffled over to make room for Domi."] },
  ] },
  { name: ["信息架构", "Diagrams"], credit: ["项目复盘图", "Project study"], pages: [
    { id: "site", title: ["Four Hearts 的两个入口", "Two ways into Four Hearts"], detail: ["在首页翻目录，在房间点物件。两条路都能读到同一份作品。", "Browse a list or pick up an object. Both routes lead back to the same work."] },
    { id: "search", title: ["知识库怎样找一页书", "Finding the right page"], detail: ["图书和目录先缩小范围。原问题跟着每一页走，交给 jev 判断相关性。", "Narrow the shelf to chapters, then send the question along with each page for jev to score."] },
    { id: "tide", title: ["一封侨批的动线", "The path of a letter"], detail: ["《潮来有信》的三张海报，沿着寄信、流转、收信的次序展开。", "Three posters follow a letter and its remittance from Southeast Asia to Chaoshan."] },
  ] },
];

type Drawing = typeof notebooks[number]["pages"][number];
const count = (n: number) => String(n).padStart(2, "0");

// Lettering stays selectable by language, independently of the pen strokes.
function MapPage({ id, lang }: { id: string; lang: number }) {
  const marker = useId();
  const ink = "#316598", red = "#ba5a3d";
  const text = (zh: string, en: string) => lang ? en : zh;
  const box = (x: number, y: number, label: string, w = 132, accent = false) =>
    <g transform={`translate(${x} ${y})`} color={accent ? red : ink}>
      <path d={`M${-w/2} -22 q${w*.48} -2 ${w} 1 l-1 42 q${-w*.46} 2 ${-w+2} 0 Z`} stroke="currentColor" fill="#fffef9"/>
      <text dy="6" fill="currentColor">{label}</text>
    </g>;
  const edge = (d: string, dashed = false) => <path d={d} stroke={ink} fill="none" strokeDasharray={dashed ? "5 5" : undefined} markerEnd={`url(#${marker})`}/>;
  return <svg viewBox="0 0 540 330" aria-hidden="true" className="folio-map" strokeWidth="1.6" textAnchor="middle">
    <defs><marker id={marker} markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto" refX="10" refY="6">
      <path d="M1 1L10 6L2 11" fill="none" stroke={ink}/></marker></defs>
    {id === "site" ? <>
      {box(270,31,"Four Hearts",156,true)}
      {edge("M270 54 V69 H127 V87")}{edge("M270 69 H413 V87")}
      {box(127,113,text("首页","Index"))}{box(413,113,text("房间","Room"))}
      {edge("M127 136 V170")}{edge("M413 136 V170")}
      {box(127,196,text("作品目录","Project index"),165)}{box(413,196,text("桌上电脑","Macintosh"),165)}
      {edge("M127 220 V242 H270 V260")}{edge("M413 220 V242 H284 V260")}
      {box(270,287,text("同一份项目档案","Project file"),191,true)}
      <path d="M212 317q57 -7 133 -4" stroke={red} fill="none"/>
    </> : id === "search" ? <>
      {box(94,57,text("原问题","Question"),134,true)}{edge("M164 57H211")}
      {box(270,57,text("筛书","Books"),107)}{edge("M325 57H377")}
      {box(444,57,text("查目录","Contents"),124)}
      {edge("M444 81V144")}{box(444,170,text("候选页","Pages"),120)}
      {edge("M383 170H324")}{edge("M94 81V118H258V144",true)}
      {box(259,170,"jev",119,true)}{edge("M259 193V253")}
      <text x="350" y="230" fill={red}>{text("逐页评分","Rank pages")}</text>
      {box(259,278,text("精读高分页","Read top pages"),177)}
      {edge("M351 278H390")}{box(452,278,text("回答","Answer"),112)}
      <path d="M219 203q38 -6 86 -4" fill="none" stroke={red}/>
    </> : <>
      <g fill={red}><text x="79" y="48">01</text><text x="250" y="48">02</text><text x="449" y="48">03</text></g>
      <g fill={ink}><text x="79" y="81">{text("南洋","Nanyang")}</text><text x="250" y="81">{text("流转","Transit")}</text><text x="449" y="81">{text("潮汕","Chaoshan")}</text></g>
      {box(79,175,text("寄批人","Sender"),113)}
      {edge("M138 169Q164 136 187 169")}{edge("M138 185Q165 216 187 185")}
      {box(249,175,text("批局","Agency"),114,true)}
      {edge("M307 173C349 174 332 124 382 123")}{edge("M307 175H382")}{edge("M307 178C349 178 332 229 382 228")}
      {box(450,123,text("母亲","Mother"),123)}{box(450,175,text("妻子","Wife"),123)}{box(450,228,text("孩子","Children"),123)}
      <path d="M47 275q20 -13 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" stroke={ink} fill="none"/>
      <text x="270" y="307" fill={red}>{text("家书与家用，同封寄出","One envelope for a letter and money")}</text>
    </>}
  </svg>;
}

function DrawingPage({ page, lang }: { page: Drawing; lang: number }) {
  if (["site", "search", "tide"].includes(page.id)) return <MapPage id={page.id} lang={lang} />;
  return <img key={page.id} src={`/sketches/${page.id}.webp`} alt={page.title[lang]} draggable={false} />;
}

export function SketchShelf() {
  const { language, copy } = useLanguage();
  const lang = language === "zh" ? 0 : 1;
  const [book, setBook] = useState(0);
  const [positions, setPositions] = useState([0,0,0]);
  const [large, setLarge] = useState(false);
  const [zoom, setZoom] = useState(false);
  const full = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (large) full.current?.showModal();
  }, [large]);
  useLayoutEffect(() => {
    const el = viewport.current;
    if (!zoom || !el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
  }, [zoom]);
  const start = useRef<{x:number; y:number} | null>(null);
  const volume = notebooks[book], position = positions[book], page = volume.pages[position];
  const changePage = (next: number) => {
    if (position === next || next < 0 || next >= volume.pages.length) return;
    setPositions(old => old.map((p,i)=>i === book ? next : p));
    setZoom(false);
    tactileFeedback("paper");
  };
  const choose = (i: number) => {
    setBook(i);
    tactileFeedback("paper");
  };
  const keys = (event: KeyboardEvent) => {
    if (zoom || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      changePage(position + (event.key === "ArrowRight" ? 1 : -1));
    }
  };
  const down = (event: PointerEvent) => {
    if (!event.isPrimary || zoom) return;
    start.current = { x:event.clientX, y:event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const read = (event: React.MouseEvent) => {
    const point = start.current;
    start.current = null;
    if (point && event.detail) {
      const dx = event.clientX - point.x, dy = event.clientY - point.y;
      if (Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy)) {
        changePage(position + (dx < 0 ? 1 : -1));
        return;
      }
      if (Math.abs(dx) + Math.abs(dy) > 10) return;
    }
    if (large) setZoom(value=>!value);
    else setLarge(true);
  };
  const controls = <div className="folio-turn">
    <button type="button" aria-label={copy.previousPage} disabled={!position} onClick={()=>changePage(position - 1)}>←</button>
    <span aria-live="polite">{count(position + 1)} / {count(volume.pages.length)}</span>
    <button type="button" aria-label={copy.nextPage} disabled={position === volume.pages.length - 1} onClick={()=>changePage(position + 1)}>→</button>
  </div>;
  return <RoomSheet className="panel--folio" title={lang ? "Sketchbooks" : "速写本"} kicker="Four Hearts   /   Studio">
    <div className="folio" onKeyDown={keys}>
      <div className="folio-volumes" role="group" aria-label={lang ? "Notebooks" : "切换本子"}>
        {notebooks.map(({name},i)=><button key={name[1]} type="button" aria-pressed={book===i} onClick={()=>choose(i)}>
          <span aria-hidden="true">{count(i+1)}</span>{name[lang]}
        </button>)}
      </div>
      <button className="folio-leaf" type="button" aria-label={(lang ? "Enlarge " : "放大") + page.title[lang]}
        onPointerDown={down} onPointerCancel={()=>{start.current=null;}} onClick={read}>
        <span className="folio-zoom" aria-hidden="true">⤢</span>
        <DrawingPage page={page} lang={lang}/>
      </button>
      <div className="folio-meta">
        <div><small>{volume.credit[lang]}</small><h3>{page.title[lang]}</h3></div>
        {controls}
      </div>
      <p className="folio-caption">{page.detail[lang]}</p>
    </div>
    {createPortal(<dialog ref={full} className="folio-large" aria-label={page.title[lang]} onClose={()=>{setLarge(false);setZoom(false)}}
      onKeyDown={event=>{event.stopPropagation();keys(event)}}>
      {large && <>
        <div className="folio-bar"><span>{volume.credit[lang]}　{page.title[lang]}</span><button type="button" onClick={()=>full.current?.close()} aria-label={copy.closePanel}>✕</button></div>
        <div className="folio-scroll" ref={viewport} key={page.id}>
          <button type="button" className="folio-picture" aria-pressed={zoom} aria-label={zoom ? (lang ? "Fit page" : "适应页面") : (lang ? "Zoom in" : "查看细节")}
            onPointerDown={down} onPointerCancel={()=>{start.current=null;}} onClick={read}>
            <DrawingPage page={page} lang={lang}/>
          </button>
        </div>
        {controls}
      </>}
    </dialog>,document.body)}
  </RoomSheet>;
}
