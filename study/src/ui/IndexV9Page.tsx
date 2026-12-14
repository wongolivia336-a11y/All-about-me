import { HEART_PETAL } from "../data/heartPalette";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import type { ArchiveEntry } from "../data/library";
import type { JournalArticle } from "../data/journal";
import type { QuickReadPageId } from "../data/quickRead";
import { educationFolders, type EducationFolder as EducationFolderData, type EducationFolderId } from "../data/education";
import { PaperFolder } from "./PaperFolder";
import { LanyardConnector, LanyardRail } from "./LanyardHardware";
import { projectText, themeText, useLanguage } from "../i18n";
import { CONTACT_EMAIL, GITHUB_USER } from "../data/links";
import type { ThemeZoomOrigin } from "../brand/Heartwheel";
import { ContactLinks } from "./ContactLinks";
import { LanguageSwitch } from "./LanguageSwitch";
import { IndexDialog, IndexFooterClover, IndexSectionAction, RoomEntryTransition } from "./IndexV9Interactions";
import "./IndexV9Interactions.css";

type RootRef = RefObject<HTMLElement | null>;
const PATHS = [
  "M-3-3C-24-10-91-26-87-63C-85-91-48-99-30-80C-4-103 16-72-3-3Z",
  "M3-3C10-24 26-91 63-87C91-85 99-48 80-30C103-4 72 16 3-3Z",
  "M-3 3C-10 24-26 91-63 87C-91 85-99 48-80 30C-103 4-72-16-3 3Z",
  "M3 3C24 10 91 26 87 63C85 91 48 99 30 80C4 103-16 72 3 3Z",
] as const;
const PETAL = HEART_PETAL;
const MODULES = ["Works", "Journal", "Experience", "Education"] as const;
const DOODLES = [
  "M5 30Q20 4 32 25T65 8",
  "M8 8H60M8 18H49M8 28H57",
  "M6 35L24 15L40 29L65 6M55 6H65V16",
  "M5 8Q20 4 35 15Q50 4 65 8V34Q50 29 35 38Q20 29 5 34Z M35 15V38",
] as const;
const SAT = (n: number) => Math.max(0, Math.min(1, n));
const CLAMP = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
const EASE = (n: number) => { const t = SAT(n); return t * t * (3 - 2 * t); };
const LERP = (a: number, b: number, t: number) => a + (b - a) * t;

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

function BrandMark({ variant = "mono", className = "" }: { variant?: "mono" | "color" | "halftone"; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const colors = variant === "mono" ? ["#222222", "#222222", "#222222", "#222222"] : PETAL;
  return (
    <svg className={className} viewBox="-110 -110 220 220" role="img" aria-label="Four Hearts">
      <defs><pattern id={`four-hearts-print-${id}`} width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.4" cy="1.4" r="1" fill="#292a27" /></pattern></defs>
      {PATHS.map((path, index) => <path key={path} d={path} fill={variant === "halftone" ? `url(#four-hearts-print-${id})` : colors[index]} />)}
    </svg>
  );
}

// Index-only transparent versions of the existing conceptual project illustrations.
const INDEX_WORK_CUTOUTS: Record<string, string> = {
  "bioaz-agent-workbench": "/visuals/selected-works/bioaz-cutout.png",
  "knock-knock": "/visuals/selected-works/knock-knock-cutout.png",
  "qiaopi": "/visuals/selected-works/qiaopi-cutout.png",
};
const indexWorkCover = (entry: ArchiveEntry) => INDEX_WORK_CUTOUTS[entry.id] ?? entry.cover;

function WorkCard({ entry, index, onOpen, onImage, isLoopClone = false }: {
  entry: ArchiveEntry;
  index: number;
  onOpen: (origin: ThemeZoomOrigin) => void;
  onImage: (entry: ArchiveEntry) => void;
  isLoopClone?: boolean;
}) {
  const { language, copy } = useLanguage();
  const title = projectText(entry, language).title;
  const localized = projectText(entry, language);
  const theme = themeText(entry.primaryTheme, language);
  const displayCover = indexWorkCover(entry);
  const photoRef = useRef<HTMLButtonElement | null>(null);
  const lensRef = useRef<HTMLSpanElement | null>(null);
  const [lensOpen, setLensOpen] = useState(false);
  const positionLens = (x: number, y: number, raised: boolean) => {
    const photo = photoRef.current;
    const lens = lensRef.current;
    if (!photo || !lens || !entry.cover) return;
    const bounds = photo.getBoundingClientRect();
    const image = photo.querySelector("img");
    photo.style.setProperty("--x", `${x}px`);
    photo.style.setProperty("--y", `${raised ? Math.max(64, y - 58) : y}px`);
    if (!image) return;
    const scale = Math.max(bounds.width / (image.naturalWidth || bounds.width), bounds.height / (image.naturalHeight || bounds.height));
    const width = (image.naturalWidth || bounds.width) * scale;
    const height = (image.naturalHeight || bounds.height) * scale;
    lens.style.backgroundImage = `url("${displayCover}")`;
    lens.style.backgroundSize = `${width * 1.65}px ${height * 1.65}px`;
    lens.style.backgroundPosition = `${64 - (x + (width - bounds.width) / 2) * 1.65}px ${64 - (y + (height - bounds.height) / 2) * 1.65}px`;
  };
  const moveLens = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse" && !lensOpen) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    positionLens(event.clientX - bounds.left, event.clientY - bounds.top, event.pointerType !== "mouse");
  };
  return (
    <article className="work" data-v9-work={entry.id} aria-hidden={isLoopClone || undefined} inert={isLoopClone}>
      <div className="work-plane">
        <button ref={photoRef} className="photo" type="button" data-image={index} data-cursor="zoom" data-lens-open={lensOpen || undefined} aria-label={`${title} — ${language === "zh" ? "放大封面" : "Zoom cover"}`} onClick={() => { if (!lensOpen && entry.cover) onImage(entry); }} onPointerDown={(event) => { if (lensOpen && event.pointerType !== "mouse") { event.currentTarget.setPointerCapture(event.pointerId); moveLens(event); } }} onPointerMove={moveLens}>
          {displayCover ? <img src={displayCover} alt="" loading="lazy" decoding="async" /> : <span className="photo-fallback"><BrandMark variant="color" /><small>{theme.label}</small></span>}
          <span className="dots" aria-hidden="true" />
          {entry.cover && <span ref={lensRef} className="lens" aria-hidden="true" />}
        </button>
        {entry.cover && <button className="work-lens-toggle" type="button" aria-pressed={lensOpen} aria-label={language === "zh" ? (lensOpen ? "关闭局部放大" : "局部放大封面") : (lensOpen ? "Close detail lens" : "Magnify cover details")} onClick={() => { if (!lensOpen && photoRef.current) { const bounds = photoRef.current.getBoundingClientRect(); positionLens(bounds.width / 2, bounds.height / 2, false); } setLensOpen((open) => !open); }}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4 4M8 10.5h5M10.5 8v5" /></svg></button>}
        <div className="work-copy">
          <span className="num">{String(index + 1).padStart(2, "0")}</span>
          <h3>{title}</h3>
          <p>{localized.summary}</p>
          <span className="work-meta">{theme.label} · {entry.year}</span>
          <button className="round" type="button" data-work={index} data-project-entry={entry.id} data-project-context="selected" data-cursor="link" aria-label={`${copy.exploreProject}: ${title}`} onClick={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            onOpen({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 });
          }}>→</button>
        </div>
      </div>
    </article>
  );
}

function ImageDialog({ entry, onClose }: { entry: ArchiveEntry; onClose: () => void }) {
  const { language } = useLanguage();
  const title = projectText(entry, language).title;
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const viewRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState({ scale: 1, x: 0, y: 0 });
  const zoomRef = useRef(zoom);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const gestureRef = useRef<null | { kind: "pan"; id: number; x: number; y: number; originX: number; originY: number } | { kind: "pinch"; ids: [number, number]; distance: number; midpointX: number; midpointY: number; centerX: number; centerY: number; origin: { scale: number; x: number; y: number } }>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
  }, []);

  const applyZoom = (next: { scale: number; x: number; y: number }) => {
    const scale = CLAMP(next.scale, 1, 4), view = viewRef.current, image = imageRef.current;
    let x = 0, y = 0;
    if (view && image?.naturalWidth && image.naturalHeight && scale > 1) {
      const bounds = view.getBoundingClientRect();
      const fit = Math.min(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
      const maxX = Math.max(0, (image.naturalWidth * fit * scale - bounds.width) / 2);
      const maxY = Math.max(0, (image.naturalHeight * fit * scale - bounds.height) / 2);
      x = CLAMP(next.x, -maxX, maxX); y = CLAMP(next.y, -maxY, maxY);
    }
    const previous = zoomRef.current;
    if (Math.abs(previous.scale - scale) < .0001 && Math.abs(previous.x - x) < .01 && Math.abs(previous.y - y) < .01) return;
    const value = { scale, x, y };
    zoomRef.current = value; setZoom(value);
  };
  const beginGesture = () => {
    const points = [...pointersRef.current.entries()];
    if (points.length >= 2) {
      const [[firstId, first], [secondId, second]] = points;
      const bounds = viewRef.current?.getBoundingClientRect();
      if (!bounds) return;
      gestureRef.current = { kind: "pinch", ids: [firstId, secondId], distance: Math.max(1, Math.hypot(second.x - first.x, second.y - first.y)), midpointX: (first.x + second.x) / 2, midpointY: (first.y + second.y) / 2, centerX: bounds.left + bounds.width / 2, centerY: bounds.top + bounds.height / 2, origin: { ...zoomRef.current } };
    } else if (points.length === 1 && zoomRef.current.scale > 1) {
      const [id, point] = points[0];
      gestureRef.current = { kind: "pan", id, x: point.x, y: point.y, originX: zoomRef.current.x, originY: zoomRef.current.y };
    } else gestureRef.current = null;
  };
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* The preview may release capture itself. */ }
    beginGesture();
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (gesture.kind === "pan") {
      const point = pointersRef.current.get(gesture.id);
      if (point) applyZoom({ ...zoomRef.current, x: gesture.originX + point.x - gesture.x, y: gesture.originY + point.y - gesture.y });
    } else {
      const first = pointersRef.current.get(gesture.ids[0]), second = pointersRef.current.get(gesture.ids[1]);
      if (!first || !second) return;
      const scale = CLAMP(gesture.origin.scale * Math.hypot(second.x - first.x, second.y - first.y) / gesture.distance, 1, 4);
      const ratio = scale / gesture.origin.scale;
      const midpointX = (first.x + second.x) / 2, midpointY = (first.y + second.y) / 2;
      applyZoom({ scale, x: gesture.origin.x + midpointX - gesture.midpointX + (gesture.midpointX - gesture.centerX - gesture.origin.x) * (1 - ratio), y: gesture.origin.y + midpointY - gesture.midpointY + (gesture.midpointY - gesture.centerY - gesture.origin.y) * (1 - ratio) });
    }
    event.preventDefault();
  };
  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    beginGesture();
  };
  const onZoomKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const direction: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const move = direction[event.key];
    if (!move || zoomRef.current.scale <= 1) return;
    event.preventDefault();
    const step = event.shiftKey ? 60 : 24;
    applyZoom({ ...zoomRef.current, x: zoomRef.current.x + move[0] * step, y: zoomRef.current.y + move[1] * step });
  };
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const resize = () => applyZoom(zoomRef.current);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    observer?.observe(view); window.addEventListener("resize", resize);
    return () => { observer?.disconnect(); window.removeEventListener("resize", resize); };
  }, []);
  if (!entry.cover) return null;
  return (
    <dialog ref={dialogRef} className="dialog image-dialog" aria-label={title} onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}>
      <div className="dialog-top"><span id="modal-title">{title}</span><button className="dialog-close" type="button" data-cursor="link" aria-label={language === "zh" ? "关闭图片" : "Close image"} onClick={() => dialogRef.current?.close()}>×</button></div>
      <div className="dialog-body">
        <div ref={viewRef} className="zoom-view" role="region" tabIndex={0} aria-label={language === "zh" ? "作品图片，放大后可用方向键移动" : "Project image; use arrow keys to move when zoomed"} data-cursor={zoom.scale > 1 ? "drag" : "zoom"} data-zoomed={zoom.scale > 1 || undefined} onKeyDown={onZoomKey} onWheel={(event) => { event.preventDefault(); applyZoom({ ...zoomRef.current, scale: zoomRef.current.scale + (event.deltaY < 0 ? .15 : -.15) }); }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onDoubleClick={() => applyZoom({ scale: zoomRef.current.scale > 1 ? 1 : 2, x: 0, y: 0 })}>
          <img ref={imageRef} src={indexWorkCover(entry)} alt={title} draggable={false} onLoad={() => applyZoom(zoomRef.current)} style={{ transform: `translate(${zoom.x}px,${zoom.y}px) scale(${zoom.scale})` }} />
        </div>
        <div className="zoom-tools"><button type="button" className="round" data-cursor="link" aria-label={language === "zh" ? "缩小" : "Zoom out"} onClick={() => applyZoom({ ...zoomRef.current, scale: zoomRef.current.scale - .25 })}>−</button><span>{Math.round(zoom.scale * 100)}%</span><button type="button" className="round" data-cursor="link" aria-label={language === "zh" ? "放大" : "Zoom in"} onClick={() => applyZoom({ ...zoomRef.current, scale: zoomRef.current.scale + .25 })}>＋</button><button type="button" data-cursor="link" onClick={() => applyZoom({ scale: 1, x: 0, y: 0 })}>{language === "zh" ? "重置" : "Reset"}</button></div>
      </div>
    </dialog>
  );
}

function JournalNote({ article, index, previewed, onPreview, onOpen }: { article: JournalArticle; index: number; previewed: boolean; onPreview: (id: string) => void; onOpen: (id: string, trigger: HTMLButtonElement) => void }) {
  const { language, copy } = useLanguage();
  const noteRef = useRef<HTMLButtonElement | null>(null);
  const pointerTypeRef = useRef("mouse");
  const title = article.title[language];
  const summary = article.summary[language];
  const picture = article.blocks?.find((block) => block.type === "image");
  const image = picture?.type === "image" ? picture.src : `/visuals/four-hearts-v9/paper-${index % 5}.png`;
  const topics = article.topics[language].slice(0, 2).join(" · ");
  const action = previewed ? (language === "zh" ? "再次轻点阅读全文" : "Tap again to read") : (language === "zh" ? "轻点展开预览" : "Tap to unfold preview");
  return (
    <button ref={noteRef} className={`note reveal${previewed ? " unfolded" : ""}${index % 4 === 1 ? " grid" : ""}${index % 4 === 3 ? " fold" : ""}`} type="button" data-cursor="paper" data-note={index} aria-expanded={previewed} aria-label={`${title} — ${previewed || pointerTypeRef.current !== "mouse" ? action : copy.journalPaperOpen}`} onPointerDown={(event) => { pointerTypeRef.current = event.pointerType; }} onPointerEnter={(event) => { if (event.pointerType === "mouse") event.currentTarget.classList.remove("paper-returning"); }} onPointerLeave={(event) => { if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible")) event.currentTarget.classList.add("paper-returning"); }} onFocus={(event) => event.currentTarget.classList.remove("paper-returning")} onBlur={(event) => { if (!previewed && !event.currentTarget.matches(":hover")) event.currentTarget.classList.add("paper-returning"); }} onClick={(event) => { if (event.detail !== 0 && pointerTypeRef.current !== "mouse" && !previewed) { event.currentTarget.classList.remove("paper-returning"); onPreview(article.id); const rail = event.currentTarget.closest<HTMLElement>(".journal-grid"); if (rail) { const item = event.currentTarget.getBoundingClientRect(), bounds = rail.getBoundingClientRect(); rail.scrollTo({ left: rail.scrollLeft + item.left + item.width / 2 - bounds.left - bounds.width / 2, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); } } else onOpen(article.id, event.currentTarget); }}>
      <span className={`paper-wad paper-wad--${index % 5}`} aria-hidden="true"><span className="paper-frame paper-frame--one" /><span className="paper-frame paper-frame--two" /><span className="paper-frame paper-frame--three" /><span className="paper-frame paper-frame--four" /></span>
      <span className="pic"><img className="paper-photo" src={image} alt="" loading="lazy" decoding="async" /></span>
      <strong>{title}</strong><small className="note-meta">{article.dateLabel?.[language] ?? article.date ?? topics}</small><span className="foldcorner" aria-hidden="true" />
      <span className="unfold-content" aria-hidden="true"><strong>{title}</strong>{picture?.type === "image" && !picture.src.includes("/four-hearts-v9/paper-") && <img src={image} alt="" />}<span className="note-lines" /><small>{summary}</small><span className="note-read-cue">{language === "zh" ? "轻点阅读" : "Tap to read"} <span aria-hidden="true">→</span></span></span>
    </button>
  );
}

function ImageAwareBadge({ buttonRef, onOpen }: { buttonRef: (element: HTMLButtonElement | null) => void; onOpen: () => void }) {
  const { language } = useLanguage();
  return (
    <div className="badge-wrap">
      <button ref={buttonRef} className="badge-btn" type="button" aria-haspopup="dialog" aria-label={language === "zh" ? "打开 BioAZ 实习档案" : "Open BioAZ experience archive"} data-cursor="link" onClick={onOpen}>
        <span className="badge-hanger" aria-hidden="true">
          <LanyardConnector />
          <span className="badge-rotor">
            <span className="badge-face">
              <span className="badge-topline"><span>FOUR HEARTS</span><span>01</span></span>
              <strong>BioAZ</strong><small>{language === "zh" ? "AI 产品与 Agent 工作流设计" : "AI product and agent workflow design"}</small>
              <img className="badge-art" src="/visuals/quick-read/experience/bioaz-workflow.png" alt="" loading="lazy" decoding="async" />
              <span className="badge-footer"><span>OLIVIA WONG</span><span>↗︎</span></span>
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}

function EducationFolder({ folder, onOpen }: { folder: EducationFolderData; onOpen: () => void }) {
  const { language } = useLanguage();
  const title = folder.title[language];
  return (
    <div className="folder-unit">
      <button className="folder-btn" type="button" aria-haspopup="dialog" aria-label={language === "zh" ? `打开${title}教育档案` : `Open ${title} education archive`} data-cursor="folder" onClick={onOpen}>
        <PaperFolder folder={folder} language={language} />
        <span className="folder-caption"><span>{language === "zh" ? "打开文件夹" : "Open folder"}</span><span aria-hidden="true">↗︎</span></span>
      </button>
    </div>
  );
}

interface CloverModule { title: string; description: string; tags: readonly string[]; image?: string }
interface CloverLabProps {
  active: boolean;
  featuredEntries: readonly ArchiveEntry[];
  articles: readonly JournalArticle[];
  onNavigate: (id: string) => void;
}

function CloverLab({ active, featuredEntries, articles, onNavigate }: CloverLabProps) {
  const { language } = useLanguage();
  const moduleLabels = language === "zh" ? ["作品", "手记", "实习", "教育"] as const : MODULES;
  const reduced = useReducedMotion();
  const textureId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const labRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rotorRef = useRef<SVGGElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const windRef = useRef<HTMLCanvasElement | null>(null);
  const [activeLeaf, setActiveLeaf] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const stateRef = useRef({ active: 0, pinned: false, hovered: false, spinning: false, angle: 135, spin: 0, target: null as number | null, lastWheel: 0, drag: null as null | { id: number; x: number; y: number; last: number; lastTime: number; moved: boolean } });
  const firstEntry = featuredEntries[0];
  const firstProject = firstEntry ? projectText(firstEntry, language) : null;
  const firstArticle = articles.find((article) => article.status === "published") ?? articles[0];
  const firstArticleImage = firstArticle?.blocks?.find((block) => block.type === "image");
  const modules: CloverModule[] = [
    { title: firstProject?.title ?? moduleLabels[0], description: firstProject?.summary ?? "", tags: firstProject?.tags ?? [], image: firstEntry?.cover },
    { title: firstArticle?.title[language] ?? moduleLabels[1], description: firstArticle?.summary[language] ?? "", tags: firstArticle?.topics[language] ?? [], image: firstArticleImage?.type === "image" ? firstArticleImage.src : undefined },
    { title: "BioAZ", description: language === "zh" ? "参与 AI 产品界面与 Agent 工作流原型设计，关注信息如何被整理、审阅与交接。" : "AI product UI and agent workflow prototypes, focused on how information is organized, reviewed and handed off.", tags: language === "zh" ? ["AI 产品", "Agent 工作流"] : ["AI product", "Agent workflow"], image: "/visuals/quick-read/experience/bioaz-workflow.png" },
    { title: language === "zh" ? "同济大学" : "Tongji University", description: language === "zh" ? "人工智能与数据设计 · 设计创意学院" : "AI & Data Design · College of Design and Innovation", tags: language === "zh" ? ["同济大学", "Gamma QGIS"] : ["Tongji", "Gamma QGIS"], image: "/visuals/quick-read/education/ai-data-design.png" },
  ];
  const module = modules[activeLeaf];
  const moduleText = language === "zh" ? ["我做过的一些项目", "还没想完的事", "工作里的学习", "一路学过来的东西"][activeLeaf] : ["Projects I’ve made", "Things I’m still thinking about", "What I’m learning at work", "What I’ve studied along the way"][activeLeaf];
  const closestLeaf = () => {
    const { angle } = stateRef.current;
    let best = 0, distance = Infinity;
    [-135, -45, 135, 45].forEach((target, index) => {
      const delta = Math.abs(((target + angle + 180) % 360 + 360) % 360 - 180);
      if (delta < distance) { distance = delta; best = index; }
    });
    return best;
  };
  useEffect(() => {
    const stage = stageRef.current;
    const rotor = rotorRef.current;
    const lab = labRef.current;
    const canvas = windRef.current;
    const preview = previewRef.current;
    const context = canvas?.getContext("2d");
    if (!active || !stage || !rotor || !lab || !canvas || !context) return;
    const fine = window.matchMedia("(pointer:fine) and (hover:hover)").matches;
    const angles = [-135, -45, 135, 45];
    let width = 0, height = 0, dpr = 1, lightStrength = 0, lightX = 0, lightY = 0, lightReady = false;
    // Keep the canvas texture boundary clear of the card, including at fractional device scales.
    const windBleed = 32;
    canvas.style.setProperty("--wind-bleed", `${windBleed}px`);
    let lightColor = [167, 179, 154];
    let seed = 842;
    const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    // Keep the same quiet trail on touch screens while avoiding desktop-scale canvas work.
    const windDots = Array.from({ length: fine ? 1500 : 480 }, () => ({ u: rand(), v: (rand() * 2 - 1) * Math.pow(rand(), .30), size: .45 + rand() * 1.55, phase: rand() * Math.PI * 2, alpha: .12 + rand() * .63 }));
    const resize = () => {
      const rect = lab.getBoundingClientRect(); width = rect.width; height = rect.height; dpr = Math.min(fine ? 2 : 1.5, window.devicePixelRatio || 1);
      canvas.width = Math.ceil((width + windBleed * 2) * dpr); canvas.height = Math.ceil(height * dpr);
      const scaleX = canvas.width / (width + windBleed * 2), scaleY = height ? canvas.height / height : dpr;
      context.setTransform(scaleX, 0, 0, scaleY, windBleed * scaleX, 0); lightReady = false;
    };
    resize();
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { resize(); schedule(); });
    resizeObserver?.observe(lab);
    let last = performance.now();
    let frame = 0, inView = true;
    const schedule = () => { if (inView && !frame) frame = requestAnimationFrame(tick); };
    let hoverTimerId: number | null = null;
    let suppressLeafClickUntil = 0;
    const paint = (index: number) => {
      stateRef.current.active = index;
      setActiveLeaf(index);
      lab.style.setProperty("--accent", PETAL[index]);
      lab.style.setProperty("--rgb", ["167,179,154", "216,176,178", "178,193,211", "230,208,154"][index]);
      rotor.querySelectorAll("[data-leaf]").forEach((path, i) => path.classList.toggle("active", i === index));
      rotor.querySelectorAll<SVGTextElement>(".petal-text").forEach((label, i) => {
        if (i === index) label.setAttribute("aria-current", "true");
        else label.removeAttribute("aria-current");
      });
      schedule();
    };
    const state = () => {
      const s = stateRef.current;
      lab.classList.toggle("is-preview", s.hovered || s.spinning || s.pinned);
      lab.classList.toggle("is-pinned", s.pinned);
      setPinned(s.pinned); setHovered(s.hovered); setSpinning(s.spinning);
      schedule();
    };
    const focusLeaf = (index: number, fix = false) => {
      const s = stateRef.current;
      paint(index);
      const targetAngle = -angles[index];
      s.target = s.angle + (((targetAngle - s.angle + 180) % 360 + 360) % 360 - 180);
      s.spin = 0; s.spinning = !reduced; s.pinned = fix;
      if (reduced) { s.angle = s.target; s.target = null; s.spinning = false; }
      state();
    };
    const onLeafEnter = (event: Event) => {
      const pointer = event as PointerEvent;
      const leaf = (event.target as Element).closest<SVGElement>("[data-leaf]");
      const index = Number(leaf?.getAttribute("data-leaf"));
      const s = stateRef.current;
      if (pointer.pointerType === "mouse" && !s.pinned && !s.spinning && Number.isFinite(index)) { s.hovered = true; paint(index); state(); }
    };
    const onLeafClick = (event: Event) => {
      const leaf = (event.target as Element).closest<SVGElement>("[data-leaf]");
      if (!leaf) return;
      const index = Number(leaf.getAttribute("data-leaf"));
      const s = stateRef.current;
      if (s.drag?.moved || performance.now() < suppressLeafClickUntil) return;
      if (s.pinned && s.active === index) { s.pinned = false; state(); }
      else focusLeaf(index, true);
    };
    const onWheel = (event: WheelEvent) => {
      if (!fine || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      const s = stateRef.current;
      s.pinned = false; s.hovered = true;
      if (reduced) { focusLeaf((s.active + (delta > 0 ? 1 : 3)) % 4); return; }
      s.target = null; s.spin = CLAMP(s.spin + delta * 1.7, -750, 750); s.lastWheel = performance.now(); s.spinning = true; state();
    };
    const onKey = (event: KeyboardEvent) => {
      const s = stateRef.current;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault(); focusLeaf((s.active + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : 3)) % 4);
      } else if (event.key === "Escape" && s.pinned) {
        event.preventDefault(); s.pinned = false; state();
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const leaf = (event.target as Element).closest<SVGElement>("[data-leaf]");
        const index = leaf ? Number(leaf.getAttribute("data-leaf")) : s.active;
        focusLeaf(index, !(s.pinned && s.active === index));
      }
    };
    const onStageEnter = (event: PointerEvent) => { if (event.pointerType === "mouse") { if (hoverTimerId !== null) clearTimeout(hoverTimerId); stateRef.current.hovered = true; state(); } };
    const onStageLeave = () => {
      if (hoverTimerId !== null) clearTimeout(hoverTimerId);
      hoverTimerId = window.setTimeout(() => {
        if (!preview?.matches(":hover") && !stage.matches(":hover")) { stateRef.current.hovered = false; state(); }
      }, 190);
    };
    const onPreviewEnter = (event: PointerEvent) => { if (event.pointerType === "mouse") { if (hoverTimerId !== null) clearTimeout(hoverTimerId); stateRef.current.hovered = true; state(); } };
    const onPreviewLeave = () => {
      if (hoverTimerId !== null) clearTimeout(hoverTimerId);
      hoverTimerId = window.setTimeout(() => { if (!stage.matches(":hover")) { stateRef.current.hovered = false; state(); } }, 150);
    };
    const onPointerDown = (event: PointerEvent) => { if (event.isPrimary && event.pointerType !== "mouse") stateRef.current.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, last: event.clientX, lastTime: performance.now(), moved: false }; };
    const onPointerMove = (event: PointerEvent) => {
      const s = stateRef.current, drag = s.drag;
      if (!drag || drag.id !== event.pointerId || event.pointerType === "mouse") return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) { drag.moved = true; stage.setPointerCapture(event.pointerId); s.pinned = false; s.hovered = true; s.target = null; s.spinning = true; }
      if (drag.moved) {
        const now = performance.now(), elapsed = Math.max(8, now - drag.lastTime), delta = event.clientX - drag.last;
        if (!reduced) { s.angle += delta * .85; s.spin = CLAMP(s.spin * .45 + delta * .85 / elapsed * 1000 * .55, -650, 650); paint(closestLeaf()); }
        drag.last = event.clientX; drag.lastTime = now; state();
      }
    };
    const onPointerUp = (event: PointerEvent) => {
      const s = stateRef.current, drag = s.drag;
      if (!drag || drag.id !== event.pointerId) return;
      if (drag.moved) { if (reduced) focusLeaf((s.active + (event.clientX - drag.x > 0 ? 1 : 3)) % 4); s.lastWheel = performance.now(); suppressLeafClickUntil = performance.now() + 400; }
      s.drag = null;
    };
    const onPointerCancel = (event: PointerEvent) => {
      const s = stateRef.current;
      if (!s.drag || s.drag.id !== event.pointerId) return;
      const moved = s.drag.moved;
      s.drag = null; s.hovered = false;
      if (moved) focusLeaf(closestLeaf()); else state();
    };
    const updateLab = (dt: number, now: number) => {
      const s = stateRef.current;
      if (s.target !== null && !reduced) {
        const delta = s.target - s.angle;
        s.spin += (delta * 34 - s.spin * 11) * dt;
        s.angle += s.spin * dt;
        if (Math.abs(delta) < .2 && Math.abs(s.spin) < 1) { s.angle = s.target; s.target = null; s.spin = 0; s.spinning = false; state(); }
      } else if (!reduced && s.spinning && !s.drag?.moved) {
        s.angle += s.spin * dt; s.spin *= Math.exp(-3.7 * dt);
        if (Math.abs(s.spin) < 14 && now - s.lastWheel > 160) focusLeaf(closestLeaf(), s.pinned);
        else if (!s.pinned && closestLeaf() !== s.active) paint(closestLeaf());
      }
      rotor.setAttribute("transform", `rotate(${s.angle})`);
      rotor.querySelectorAll<SVGTextElement>(".petal-text").forEach((text) => text.setAttribute("transform", `rotate(${-s.angle} ${text.getAttribute("x")} ${text.getAttribute("y")})`));
    };
    const drawWind = (dt: number, now: number) => {
      if (!width || !height || reduced || !preview) return;
      const s = stateRef.current;
      const goal = s.pinned ? .58 : (s.hovered || s.spinning ? 1 : 0);
      lightStrength += (goal - lightStrength) * (1 - Math.exp(-9 * dt));
      context.clearRect(-windBleed, 0, width + windBleed * 2, height);
      if (lightStrength < .005) return;
      const bounds = lab.getBoundingClientRect();
      const leaf = rotor.querySelector<SVGGraphicsElement>(`[data-leaf="${s.active}"]`);
      const matrix = leaf?.getScreenCTM();
      if (!matrix) return;
      const a = angles[s.active] * Math.PI / 180;
      const point = new DOMPoint(Math.cos(a) * 53, Math.sin(a) * 53).matrixTransform(matrix);
      const sx = point.x - bounds.left, sy = point.y - bounds.top;
      if (!lightReady) { lightX = sx; lightY = sy; lightReady = true; }
      const f = 1 - Math.exp(-18 * dt);
      lightX += (sx - lightX) * f; lightY += (sy - lightY) * f;
      const target = preview.getBoundingClientRect(), ex = target.left - bounds.left + target.width * .56, ey = target.top - bounds.top + target.height * .53;
      const rgb = ["167,179,154", "216,176,178", "178,193,211", "230,208,154"][s.active].split(",").map(Number);
      lightColor = lightColor.map((value, index) => value + (rgb[index] - value) * (1 - Math.exp(-8 * dt)));
      const color = lightColor.map(Math.round).join(","), dx = ex - lightX, dy = ey - lightY, nx = -dy / (Math.hypot(dx, dy) || 1), ny = dx / (Math.hypot(dx, dy) || 1);
      const force = Math.min(1, Math.abs(s.spin) / 500), seconds = now * .001;
      context.save();
      for (let j = 0; j < 12; j++) {
        const u = j / 11, x = lightX + dx * u, y = lightY + dy * u + Math.sin(u * Math.PI) * 10, radius = 22 + u * 135;
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `rgba(${color},${lightStrength * (.065 + u * .035)})`);
        gradient.addColorStop(.48, `rgba(${color},${lightStrength * .026})`);
        gradient.addColorStop(1, `rgba(${color},0)`);
        context.fillStyle = gradient; context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      for (const dot of windDots) {
        const u = (dot.u + seconds * (.025 + force * .14)) % 1;
        const spread = (19 + Math.pow(u, 1.06) * Math.min(height * .44, 200)) * (1 + force * .13);
        const v = dot.v * spread + Math.sin(seconds * .9 + dot.phase + u * 5) * 2.7;
        const x = lightX + dx * u + nx * v, y = lightY + dy * u + ny * v + Math.sin(u * Math.PI) * 13;
        const fade = Math.sin(Math.PI * Math.min(.999, u)) ** .4;
        context.fillStyle = `rgba(${color},${dot.alpha * lightStrength * fade * (s.pinned ? .67 : 1)})`;
        context.beginPath(); context.ellipse(x, y, dot.size * (1 + force * .65), dot.size * .75, Math.atan2(dy, dx), 0, Math.PI * 2); context.fill();
      }
      // Fade the extra pixels to transparent before the backing surface is composited.
      context.globalCompositeOperation = "destination-out";
      const leftFade = context.createLinearGradient(-windBleed, 0, 0, 0);
      leftFade.addColorStop(0, "rgba(0,0,0,1)"); leftFade.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = leftFade; context.fillRect(-windBleed, 0, windBleed, height);
      const rightFade = context.createLinearGradient(width, 0, width + windBleed, 0);
      rightFade.addColorStop(0, "rgba(0,0,0,0)"); rightFade.addColorStop(1, "rgba(0,0,0,1)");
      context.fillStyle = rightFade; context.fillRect(width, 0, windBleed, height);
      context.clearRect(-windBleed, 0, 1, height); context.clearRect(width + windBleed - 1, 0, 1, height);
      lab.style.setProperty("--bloom", lightStrength.toFixed(3)); context.restore();
    };
    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      updateLab(dt, now); drawWind(dt, now);
      const s = stateRef.current;
      if (!reduced && (s.hovered || s.spinning || s.pinned || s.drag?.moved || lightStrength > .005)) schedule();
    };
    const visibilityObserver = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      if (inView) schedule();
      else { cancelAnimationFrame(frame); frame = 0; }
    }, { root: lab.closest("main") });
    visibilityObserver?.observe(lab);
    // A detail overlay pauses this component; resume the leaf the visitor chose.
    stateRef.current.hovered = false;
    stateRef.current.drag = null;
    paint(stateRef.current.active); state();
    const leaves = Array.from(rotor.querySelectorAll<SVGElement>("[data-leaf]"));
    leaves.forEach((leaf) => { leaf.addEventListener("pointerenter", onLeafEnter); leaf.addEventListener("click", onLeafClick); });
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("keydown", onKey);
    stage.addEventListener("pointerenter", onStageEnter);
    stage.addEventListener("pointerleave", onStageLeave);
    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointercancel", onPointerCancel);
    preview?.addEventListener("pointerenter", onPreviewEnter);
    preview?.addEventListener("pointerleave", onPreviewLeave);
    schedule();
    return () => {
      leaves.forEach((leaf) => { leaf.removeEventListener("pointerenter", onLeafEnter); leaf.removeEventListener("click", onLeafClick); });
      stage.removeEventListener("wheel", onWheel); stage.removeEventListener("keydown", onKey);
      stage.removeEventListener("pointerenter", onStageEnter); stage.removeEventListener("pointerleave", onStageLeave);
      stage.removeEventListener("pointerdown", onPointerDown); stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", onPointerUp); stage.removeEventListener("pointercancel", onPointerCancel);
      preview?.removeEventListener("pointerenter", onPreviewEnter); preview?.removeEventListener("pointerleave", onPreviewLeave);
      resizeObserver?.disconnect(); visibilityObserver?.disconnect(); if (hoverTimerId !== null) clearTimeout(hoverTimerId); cancelAnimationFrame(frame);
      context.clearRect(-windBleed, 0, width + windBleed * 2, height); lab.classList.remove("is-preview", "is-pinned");
    };
  }, [active, reduced, modules.length]);

  const paths = PATHS;
  return (
    <div id="lab" ref={labRef} className={`hero-visual${hovered || spinning || pinned ? " is-preview" : ""}${pinned ? " is-pinned" : ""}`} data-scheme="AB">
      <canvas ref={windRef} id="wind-light" aria-hidden="true" />
      <div className="clover-touch-hint" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M15 4 5 14m0-7v7h7" /></svg>{language === "zh" ? "轻点一片叶子" : "tap a leaf"}</div>
      <div ref={stageRef} className="clover-stage" tabIndex={0} role="group" aria-label={language === "zh" ? "四叶草：滚轮或方向键旋转，回车固定或取消固定，Esc 取消固定" : "Four Hearts: scroll or use arrow keys to turn; Enter pins or unpins, Escape unpins"} data-cursor="clover">
        <span className="beam" aria-hidden="true" />
        <svg className="hero-clover clover-svg" viewBox="-110 -110 220 220" role="img" aria-label="Four Hearts">
          <defs>
            {PETAL.map((color, index) => <linearGradient key={index} id={`leaf${index}`} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor={color} /><stop offset="1" stopColor={color} stopOpacity=".72" /></linearGradient>)}
            <pattern id={`v9-leaf-dots-${textureId}`} width="2.7" height="2.7" patternUnits="userSpaceOnUse"><circle cx=".7" cy=".8" r=".43" fill="#344134" opacity=".14" /><circle cx="2" cy="2.2" r=".35" fill="#fff" opacity=".6" /></pattern>
          </defs>
          <g ref={rotorRef} id="rotor">
            {paths.map((path, index) => {
              const angle = [-135, -45, 135, 45][index] * Math.PI / 180;
              const dx = Math.cos(angle), dy = Math.sin(angle);
              const [labelX, labelY] = [[-38, -52], [51, -38], [-52, 37], [37, 51]][index];
              const vein = `M${dx * 6} ${dy * 6} Q${dx * 37 - dy * 6} ${dy * 37 + dx * 6} ${dx * 73} ${dy * 73} M${dx * 37} ${dy * 37} L${dx * 57 - dy * 20} ${dy * 57 + dx * 20} M${dx * 48} ${dy * 48} L${dx * 65 + dy * 17} ${dy * 65 - dx * 17}`;
              return <g key={path}>
                <path d={path} className={`leaf-sticker-edge${pinned && activeLeaf === index ? " is-selected" : ""}`} aria-hidden="true" />
                <path d={path} fill={`url(#leaf${index})`} data-leaf={index} role="button" tabIndex={0} aria-label={moduleLabels[index]} aria-pressed={pinned && activeLeaf === index} />
                <path d={path} className="leaf-print" fill={`url(#v9-leaf-dots-${textureId})`} pointerEvents="none" aria-hidden="true" />
                <path d={vein} className="leaf-vein" pointerEvents="none" aria-hidden="true" />
                <text className="petal-text" x={labelX} y={labelY} textAnchor="middle" dominantBaseline="central">{moduleLabels[index]}</text>
              </g>;
            })}
          </g>
        </svg>
      </div>
      <div ref={previewRef} className="preview" data-pinned={pinned ? "true" : undefined}>
        <svg className="preview-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#fffefa" stroke={PETAL[activeLeaf]} d="M12 17C20 8 31 9 40 12C49 5 60 7 66 13C77 8 90 13 91 24C101 31 96 42 91 48C101 59 94 70 84 72C83 85 71 91 60 85C50 94 38 90 34 82C21 87 10 79 13 67C2 61 4 49 10 43C3 34 5 23 12 17Z" /></svg>

        <h2 id="pname">{moduleLabels[activeLeaf]}</h2><p id="pdesc">{activeLeaf < 2 ? moduleText : module.description}</p>
        <svg className="doodle" viewBox="0 0 72 44" aria-hidden="true"><path fill="none" stroke={PETAL[activeLeaf]} d={DOODLES[activeLeaf]} /></svg>
        <div className="placeholder">
          {module.image ? <img src={module.image} alt="" loading="lazy" decoding="async" /> : <svg viewBox="0 0 200 90" aria-hidden="true"><path d="M0 67 Q40 20 80 57 T160 35 T220 54" fill="none" stroke="currentColor" strokeWidth="1.3" /><circle cx="148" cy="34" r="14" fill="none" stroke="currentColor" strokeWidth="1" /></svg>}
          <span>{module.title}</span>
        </div>
        <div id="preview-tags" className="preview-tags">{module.tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div>
        <button className="preview-explore" type="button" onClick={() => onNavigate(["works", "journal", "experience", "education"][activeLeaf])}>{language === "zh" ? `看看${moduleLabels[activeLeaf]}` : `Explore ${moduleLabels[activeLeaf]}`}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-5-5 5 5-5 5" /></svg></button>
        <span className="curl" aria-hidden="true" />
      </div>
    </div>
  );
}

interface StickerSpec { name: string; selector: string; x: number; zone: "heroBottom" | "heroTop" | "heading" | "bottom" | "cine" | "cineLow"; size: number; rotation: number; dir: number; order: number }
const STICKER_SPECS: readonly StickerSpec[] = [
  { name: "hearts", selector: "#index", x: .105, zone: "heroBottom", size: 122, rotation: -14, dir: -1, order: 0 },
  { name: "whatif", selector: "#index", x: .375, zone: "heroBottom", size: 96, rotation: 7, dir: -1, order: 1 },
  { name: "eyes", selector: "#index", x: .90, zone: "heroTop", size: 100, rotation: -9, dir: 1, order: 2 },
  { name: "bubble", selector: "#index", x: .90, zone: "heroBottom", size: 77, rotation: 11, dir: 1, order: 3 },
  { name: "hand", selector: "#works", x: .92, zone: "heading", size: 125, rotation: -10, dir: 1, order: 0 },
  { name: "lens", selector: "#works", x: .14, zone: "bottom", size: 83, rotation: 13, dir: -1, order: 1 },
  { name: "cat", selector: "#journal", x: .90, zone: "heading", size: 126, rotation: 7, dir: 1, order: 0 },
  { name: "ear", selector: "#journal", x: .12, zone: "bottom", size: 75, rotation: -13, dir: -1, order: 1 },
  { name: "record", selector: "#experience", x: .84, zone: "heading", size: 108, rotation: 13, dir: 1, order: 0 },
  { name: "jobs", selector: "#experience", x: .11, zone: "bottom", size: 98, rotation: -9, dir: -1, order: 1 },
  { name: "door", selector: "#education", x: .90, zone: "heading", size: 96, rotation: 9, dir: 1, order: 0 },
  { name: "bloom", selector: ".manifest-sticky", x: .16, zone: "cine", size: 158, rotation: -12, dir: -1, order: 0 },
  { name: "impossible", selector: ".manifest-sticky", x: .85, zone: "cine", size: 120, rotation: 14, dir: 1, order: 1 },
  { name: "pixelheart", selector: ".manifest-sticky", x: .88, zone: "cineLow", size: 88, rotation: -12, dir: 1, order: 2 },
];

const STICKER_STORAGE_KEY = "four-hearts-stickers-v1";

interface CollectedSticker {
  spec: StickerSpec;
  sectionId: string;
  returnScrollTop: number;
}

function StickerCanvas({ rootRef, active }: { rootRef: RootRef; active: boolean }) {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pocketToggleRef = useRef<HTMLButtonElement | null>(null);
  const collectedSignatureRef = useRef("");
  const availableCountRef = useRef(-1);
  const [rememberedNames] = useState(() => {
    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem(STICKER_STORAGE_KEY) ?? "[]");
      const valid = new Set(STICKER_SPECS.map((spec) => spec.name));
      return new Set(Array.isArray(saved) ? saved.filter((name): name is string => typeof name === "string" && valid.has(name)) : []);
    } catch { return new Set<string>(); }
  });
  const collectedNamesRef = useRef(rememberedNames);
  const [collected, setCollected] = useState<CollectedSticker[]>([]);
  const [availableCount, setAvailableCount] = useState(0);
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx || !active) return;
    const nav = root.querySelector<HTMLElement>(".nav");
    const manifest = root.querySelector<HTMLElement>("#manifesto"), sticky = root.querySelector<HTMLElement>(".manifest-sticky");
    const staticShots = reduced ? Array.from(root.querySelectorAll<HTMLElement>(".manifest-sticky .cine-shot")) : [];
    let sw = 0, sh = 0, dpr = 1, px = -100, py = -100, lastFrameTime = performance.now(), lastScrollAt = -1e5, frame = 0, disposed = false;
    const schedule = () => { if (!disposed && !frame) frame = requestAnimationFrame(draw); };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    type Prepared = StickerSpec & { anchor: HTMLElement; image: HTMLImageElement; backImage: HTMLImageElement; front?: HTMLCanvasElement; back?: HTMLCanvasElement; edge?: HTMLCanvasElement; frontShades?: HTMLCanvasElement[]; backShades?: HTMLCanvasElement[]; scratch?: HTMLCanvasElement; nativeW: number; nativeH: number; angle: number; tw: number; th: number; hover: number; side: number; peel: number; settled: null | { at: number; target: 0 | 1 }; ready: boolean };
    const makeCanvas = () => document.createElement("canvas");
    const stickerObjects: Prepared[] = [];
    const prepare = (object: Prepared) => {
      const image = object.image, back = object.backImage;
      if (!image.complete || !image.naturalWidth || (!reducedMotion.matches && (!back.complete || !back.naturalWidth)) || object.ready) return;
      const w = image.naturalWidth, h = image.naturalHeight, angle = object.dir * .39, ca = Math.cos(angle), sa = Math.sin(angle);
      const tw = Math.ceil(w * ca + h * Math.abs(sa)) + 4, th = Math.ceil(h * ca + w * Math.abs(sa)) + 4;
      object.nativeW = w; object.nativeH = h; object.angle = angle; object.tw = tw; object.th = th;
      const orient = (source: HTMLImageElement) => { const target = makeCanvas(); target.width = tw; target.height = th; const c = target.getContext("2d")!; c.translate(tw / 2, th / 2); c.rotate(angle); c.drawImage(source, -w / 2, -h / 2); return target; };
      const tint = (source: HTMLCanvasElement, fill: string) => { const target = makeCanvas(); target.width = tw; target.height = th; const c = target.getContext("2d")!; c.drawImage(source, 0, 0); c.globalCompositeOperation = "source-atop"; c.fillStyle = fill; c.fillRect(0, 0, tw, th); return target; };
      object.front = orient(image); object.edge = tint(object.front, "rgba(133,119,95,.70)");
      if (!reducedMotion.matches) {
        object.back = orient(back);
        object.frontShades = Array.from({ length: 9 }, (_, i) => tint(object.front!, `rgba(70,60,42,${i * .019})`));
        object.backShades = Array.from({ length: 9 }, (_, i) => tint(object.back!, `rgba(93,81,61,${i * .027})`));
        object.scratch = makeCanvas();
      }
      object.ready = true;
    };
    for (const spec of STICKER_SPECS) {
      const anchor = root.querySelector<HTMLElement>(spec.selector);
      if (!anchor) continue;
      const image = new Image(), backImage = new Image();
      const object: Prepared = { ...spec, anchor, image, backImage, nativeW: 0, nativeH: 0, angle: 0, tw: 0, th: 0, hover: 0, side: spec.dir, peel: 0, settled: null, ready: false };
      image.onload = () => { object.nativeW = image.naturalWidth; object.nativeH = image.naturalHeight; schedule(); };
      backImage.onload = schedule;
      image.src = `/visuals/four-hearts-v9/${spec.name}.png`;
      backImage.src = `/visuals/four-hearts-v9/${spec.name}-back.png`;
      stickerObjects.push(object);
    }
    const resize = () => {
      const nextWidth = window.innerWidth, nextHeight = window.innerHeight, nextDpr = Math.min(2, window.devicePixelRatio || 1);
      if (sw === nextWidth && sh === nextHeight && dpr === nextDpr && canvas.width) return;
      sw = nextWidth; sh = nextHeight; dpr = nextDpr;
      canvas.width = Math.round(sw * dpr); canvas.height = Math.round(sh * dpr); canvas.style.width = `${sw}px`; canvas.style.height = `${sh}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const onResize = () => { resize(); schedule(); };
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    resizeObserver?.observe(root);
    const page = root.querySelector<HTMLElement>(".v9-page");
    if (page) resizeObserver?.observe(page);
    const pointer = (event: PointerEvent) => { if (event.pointerType === "mouse") { px = event.clientX; py = event.clientY; schedule(); } };
    const pointerLeave = () => { px = py = -100; schedule(); };
    const anchorRects = new Map<HTMLElement, { rect: DOMRect; headingRect?: DOMRect }>();
    const stickerAnchor = (object: Prepared) => {
      let cached = anchorRects.get(object.anchor);
      if (!cached) {
        const heading = object.anchor.querySelector<HTMLElement>(".section-heading");
        cached = { rect: object.anchor.getBoundingClientRect(), headingRect: heading?.getBoundingClientRect() };
        anchorRects.set(object.anchor, cached);
      }
      const { rect, headingRect } = cached;
      const scale = sw < 600 ? .55 : sw < 1050 ? .78 : 1;
      let width = object.size * scale, height = object.nativeW ? width * object.nativeH / object.nativeW : width;
      let x = rect.left + rect.width * object.x, y = 0;
      if (object.zone === "heroBottom") { y = rect.bottom - (sw < 600 ? 32 : ({ hearts: 108, whatif: 75, bubble: 139 } as Record<string, number>)[object.name] || 88); if (sw < 600) x = rect.left + rect.width * (object.name === "hearts" ? .12 : object.name === "whatif" ? .32 : .85); }
      else if (object.zone === "heroTop") { y = rect.top + (sw < 600 ? 75 : 154); if (sw < 600) return null; }
      else if (object.zone === "heading") { y = (headingRect?.top ?? rect.top + 45) + (headingRect?.height ?? 45) * .5; if (sw < 600) { x = rect.right - width * .5 - 3; width *= .85; height *= .85; if (object.name === "hand") return null; } }
      else if (object.zone === "bottom") { y = rect.bottom - (sw < 600 ? 17 : 38); if (sw < 600) return null; }
      else if (reduced) {
        // The reduced-motion chapters are in the document flow, not a single sticky stage.
        if (sw < 850) return null;
        const shotIndex = object.name === "bloom" ? 0 : object.name === "impossible" ? 3 : 6;
        const shot = staticShots[shotIndex]?.getBoundingClientRect();
        if (!shot) return null;
        x = shot.right - Math.max(width * .7, shot.width * .075);
        y = shot.top + shot.height * .52;
      } else { if (sw < 600) return null; y = rect.top + rect.height * (object.zone === "cineLow" ? .76 : object.name === "bloom" ? .10 : .27); }
      x = Math.max(width * .55 + 7, Math.min(sw - width * .55 - 7, x));
      return { x, y, width, height, rect };
    };
    const drawBent = (object: Prepared, x: number, y: number, width: number, rotation: number, curl: number, side: number, alpha: number, flight: number) => {
      if (!object.front || !object.edge) return;
      const c = ctx, scale = width / object.nativeW, tw = object.tw * scale, th = object.th * scale;
      c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rotation * Math.PI / 180);
      if (curl < .006) {
        c.save(); c.rotate(-object.angle); c.shadowColor = "rgba(54,43,27,.16)"; c.shadowBlur = 2.1; c.shadowOffsetY = 1.6;
        c.drawImage(object.edge, -tw / 2, -th / 2 + .65, tw, th); c.shadowColor = "transparent"; c.drawImage(object.front, -tw / 2, -th / 2, tw, th); c.restore(); c.restore(); return;
      }
      if (!object.back || !object.scratch || !object.frontShades || !object.backShades) { c.restore(); return; }
      c.rotate(-object.angle);
      const bend = th * (.04 + .82 * curl), maxTheta = .10 + 3.02 * curl, radius = bend / maxTheta, pad = 24, ss = 2;
      const cw = Math.ceil((tw * 1.4 + pad * 2) * ss), ch = Math.ceil((th * 1.25 + pad * 2) * ss), scratch = object.scratch;
      if (scratch.width !== cw || scratch.height !== ch) { scratch.width = cw; scratch.height = ch; }
      const g = scratch.getContext("2d")!; g.setTransform(ss, 0, 0, ss, cw / 2, ch / 2); g.clearRect(-cw / ss / 2, -ch / ss / 2, cw / ss, ch / ss);
      const point = (v: number) => { const d = Math.max(0, bend - v), a = d / radius, z = radius * (1 - Math.cos(a)), yy = v >= bend ? v : bend - radius * Math.sin(a); return { a, z, y: yy }; };
      const strips: { index: number; p: ReturnType<typeof point>; q: ReturnType<typeof point>; z: number }[] = [];
      const n = Math.max(38, Math.ceil(th / 1.8));
      for (let i = 0; i < n; i++) { const v0 = i * th / n, v1 = (i + 1) * th / n, p = point(v0), q = point(v1); strips.push({ index: i, p, q, z: (p.z + q.z) / 2 }); }
      strips.sort((a, b) => a.z - b.z);
      for (const { index, p, q, z } of strips) {
        const a = (p.a + q.a) / 2, k = 1 + z / 520, xx = -tw * k / 2 + side * z * .075, yy = (p.y + q.y) / 2 - th / 2, hh = Math.max(.75, Math.abs(q.y - p.y) + .6), sy = index * object.th / n, dh = Math.min(object.th - sy, object.th / n + .35);
        const back = a > Math.PI / 2, shade = back ? Math.round(8 * (.18 + .72 * Math.abs(Math.sin(a)))) : Math.round(8 * (1 - Math.max(0, Math.cos(a))));
        const texture = (back ? object.backShades : object.frontShades)[Math.min(8, shade)];
        g.save(); g.translate(0, yy); if (q.y < p.y) g.scale(1, -1); g.drawImage(texture, 0, sy, object.tw, dh, xx, -hh / 2, tw * k, hh); g.restore();
      }
      c.shadowColor = `rgba(61,49,31,${.12 * (1 - flight * .7)})`; c.shadowBlur = 2.5 + curl * 5; c.shadowOffsetX = 1.2 + side * curl * 2; c.shadowOffsetY = 2 + curl * 5;
      c.drawImage(scratch, -cw / ss / 2, -ch / ss / 2, cw / ss, ch / ss); c.restore();
    };
    const draw = (time: number) => {
      frame = 0;
      let needsAnimation = false;
      const dt = Math.min(.05, (time - lastFrameTime) / 1000 || .016);
      lastFrameTime = time;
      ctx.clearRect(0, 0, sw, sh);
      anchorRects.clear();
      const manifestBounds = manifest?.getBoundingClientRect();
      const stickyTop = sticky ? parseFloat(getComputedStyle(sticky).top) || 0 : 0;
      const range = Math.max(1, (manifest?.offsetHeight ?? 1) - (sticky?.offsetHeight ?? 1));
      const rootBounds = root.getBoundingClientRect();
      const navBottom = nav?.getBoundingClientRect().bottom ?? 0;
      const rootScroll = root.scrollTop;
      const rootHeight = root.clientHeight || sh;
      const progress = manifestBounds ? SAT((stickyTop - (manifestBounds.top - rootBounds.top)) / range) : 0;
      const collectedNow: CollectedSticker[] = [];
      let availableNow = 0, collectionChanged = false;
      const hasOpenDialog = Boolean(document.querySelector('dialog[open], .v9-detail-layer .quick-read-page[role="dialog"]'));
      const pocketBounds = pocketToggleRef.current?.getBoundingClientRect();
      const pocketX = pocketBounds ? pocketBounds.left + pocketBounds.width / 2 : sw / 2;
      const pocketY = pocketBounds ? pocketBounds.top + 8 : sh - 35;
      if (!hasOpenDialog) for (const object of stickerObjects) {
        const anchor = stickerAnchor(object); if (!anchor) continue;
        availableNow++;
        const { x, y, width, height, rect } = anchor;
        const anchorScrollY = y - rootBounds.top + rootScroll;
        const scrollLine = rootScroll + rootHeight * .57;
        const sequenceOffset = object.order * Math.max(24, Math.min(58, rootHeight * .07));
        const peelProgress = SAT((scrollLine - anchorScrollY - sequenceOffset) / (rootHeight * .40));
        // The top sticker must be completely restored at scrollTop 0, even on short viewports.
        const heroTopProgress = SAT((rootScroll - Math.max(0, anchorScrollY - rootHeight * .18)) / (rootHeight * .32));
        const scrollProgress = object.zone.startsWith("cine") && !reduced ? SAT((progress - .009 - object.order * .013) / .095) : object.zone === "heroTop" ? heroTopProgress : peelProgress;
        // Finish a paused peel, and keep that finish through tiny scroll adjustments.
        let targetProgress = scrollProgress;
        if (!reducedMotion.matches) {
          const settled = object.settled;
          const hold = settled && (settled.target === 1 ? scrollProgress >= settled.at - .08 : scrollProgress <= settled.at + .08);
          if (hold) targetProgress = settled.target;
          else {
            object.settled = null;
            if (time - lastScrollAt > 220) {
              const target: 0 | 1 = scrollProgress >= .5 ? 1 : 0;
              object.settled = { at: scrollProgress, target };
              targetProgress = target;
            }
          }
        }
        if ((targetProgress <= 0 && y > sh + height * 1.6) || (targetProgress >= 1 && y < -height * 1.6)) object.peel = targetProgress;
        else {
          object.peel += (targetProgress - object.peel) * (1 - Math.exp(-14 * dt));
          if (Math.abs(targetProgress - object.peel) < .003) object.peel = targetProgress;
        }
        if (!reducedMotion.matches && Math.abs(targetProgress - object.peel) >= .003) needsAnimation = true;
        const collectedProgress = reducedMotion.matches ? targetProgress : object.peel;
        if (collectedProgress >= .995 && !collectedNamesRef.current.has(object.name)) {
          collectedNamesRef.current.add(object.name); collectionChanged = true;
        }
        if (collectedNamesRef.current.has(object.name)) {
          const sectionId = object.anchor.closest<HTMLElement>("[id]")?.id ?? "index";
          const returnScrollTop = object.zone.startsWith("cine") && !reduced
            ? rootScroll + (Math.max(0, .009 + object.order * .013 - .012) - progress) * range
            : object.zone === "heroTop" ? 0 : anchorScrollY + sequenceOffset - rootHeight * .61;
          collectedNow.push({ spec: object, sectionId, returnScrollTop });
        }
        const offscreen = object.zone.startsWith("cine") && !reduced
          ? rect.top > sh + height || (manifestBounds?.bottom ?? -1) < 100 - height
          : y < -height * 2 || y > sh + height * 2;
        if (!object.ready && !offscreen) prepare(object);
        if (!object.ready || offscreen) continue;
        const t = reducedMotion.matches ? (targetProgress >= .995 ? 1 : 0) : object.peel;
        const localX = px - x, localY = py - y;
        const near = !reducedMotion.matches && time - lastScrollAt > 180 && t < .34 && Math.abs(localX) < width * .54 && Math.abs(localY) < height * .55;
        const hoverGoal = near ? .43 + .34 * (1 - Math.min(1, Math.abs(localY + height * .45) / height)) : 0;
        object.hover += (hoverGoal - object.hover) * (1 - Math.exp(-12 * dt));
        if (Math.abs(object.hover - hoverGoal) < .004) object.hover = hoverGoal;
        else needsAnimation = true;
        if (near && t < .07) {
          const sideGoal = CLAMP(localX / (width * .35), -1, 1);
          object.side += (sideGoal - object.side) * (1 - Math.exp(-9 * dt));
          if (Math.abs(sideGoal - object.side) > .004) needsAnimation = true;
        } else if (t < .025) {
          object.side += (object.dir - object.side) * (1 - Math.exp(-6 * dt));
          if (Math.abs(object.dir - object.side) > .004) needsAnimation = true;
        }
        if (t === 0 && !near && time - lastScrollAt < 220) { object.hover = 0; object.side = object.dir; }
        const peel = EASE(t / .48), flight = EASE((t - .45) / .55), curl = Math.max(object.hover * (1 - flight), peel * (1 - .66 * EASE((t - .68) / .32)));
        const targetX = pocketX + object.dir * 8, targetY = pocketY;
        const xx = LERP(x, targetX, Math.pow(flight, .70)) + Math.sin(flight * Math.PI) * object.dir * 12;
        const yy = LERP(y, targetY, Math.pow(flight, 1.18)) - peel * 8;
        const rotation = object.rotation + object.dir * flight * 49 + object.side * curl * 3;
        let alpha = 1 - EASE((t - .96) / .04);
        alpha *= SAT((yy - navBottom - height * .35) / Math.max(1, height * .3));
        if (t >= 1 || alpha <= .001 || yy + height < 0) continue;
        drawBent(object, xx, yy, width, rotation, curl, object.side, alpha, flight);
      }
      if (!hasOpenDialog) {
        if (collectionChanged) {
          try { window.localStorage.setItem(STICKER_STORAGE_KEY, JSON.stringify([...collectedNamesRef.current])); } catch { /* The current visit still keeps its collection. */ }
        }
        const order = new Map<string, number>();
        let orderIndex = 0;
        for (const name of collectedNamesRef.current) order.set(name, orderIndex++);
        collectedNow.sort((a, b) => (order.get(a.spec.name) ?? 0) - (order.get(b.spec.name) ?? 0));
        if (availableCountRef.current !== availableNow) { availableCountRef.current = availableNow; setAvailableCount(availableNow); }
        const signature = `${collectedNow.map(({ spec }) => spec.name).join("|")}@${sw}x${sh}:${root.scrollHeight}`;
        if (collectedSignatureRef.current !== signature) { collectedSignatureRef.current = signature; setCollected(collectedNow); }
      }
      if (needsAnimation) schedule();
    };
    let hoverResumeTimer: number | null = null;
    const scroll = () => {
      lastScrollAt = performance.now();
      if (hoverResumeTimer !== null) window.clearTimeout(hoverResumeTimer);
      hoverResumeTimer = window.setTimeout(() => { hoverResumeTimer = null; schedule(); }, 240);
      schedule();
    };
    root.addEventListener("scroll", scroll, { passive: true }); root.addEventListener("pointermove", pointer); root.addEventListener("pointerleave", pointerLeave);
    window.addEventListener("resize", onResize); window.addEventListener("hashchange", schedule);
    document.addEventListener("click", schedule); document.addEventListener("keydown", schedule); document.addEventListener("visibilitychange", schedule);
    schedule();
    return () => {
      disposed = true;
      if (hoverResumeTimer !== null) window.clearTimeout(hoverResumeTimer);
      root.removeEventListener("scroll", scroll); root.removeEventListener("pointermove", pointer); root.removeEventListener("pointerleave", pointerLeave);
      window.removeEventListener("resize", onResize); window.removeEventListener("hashchange", schedule);
      document.removeEventListener("click", schedule); document.removeEventListener("keydown", schedule); document.removeEventListener("visibilitychange", schedule);
      resizeObserver?.disconnect(); cancelAnimationFrame(frame); ctx.clearRect(0, 0, sw, sh);
      for (const object of stickerObjects) { object.image.onload = null; object.backImage.onload = null; object.image.src = ""; object.backImage.src = ""; }
    };
  }, [active, reduced, rootRef]);
  if (!active || typeof document === "undefined") return null;
  return <>
    {createPortal(<canvas ref={canvasRef} className="sticker-canvas v9-sticker-canvas" id="sticker-v8" aria-hidden="true" />, document.body)}
    {createPortal(<StickerPocket rootRef={rootRef} collected={collected} total={availableCount} toggleRef={pocketToggleRef} reduced={reduced} />, document.body)}
  </>;
}

type StickerOffset = { x: number; y: number };

function StickerWallItem({ item, index, label, language, boundsRef, onVisit, onLift, onTop }: {
  item: CollectedSticker;
  index: number;
  label: string;
  language: "zh" | "en";
  boundsRef: RefObject<HTMLDivElement | null>;
  onVisit: () => void;
  onLift: () => void;
  onTop: boolean;
}) {
  const [offset, setOffset] = useState<StickerOffset>({ x: 0, y: 0 });
  const offsetRef = useRef(offset);
  const itemRef = useRef<HTMLButtonElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const suppressClick = useRef(false);
  const resetTimer = useRef<number | null>(null);
  const drag = useRef<null | { id: number; x: number; y: number; start: StickerOffset; minX: number; maxX: number; minY: number; maxY: number; moved: boolean }>(null);
  useEffect(() => () => { if (resetTimer.current !== null) window.clearTimeout(resetTimer.current); }, []);

  const limits = (button: HTMLButtonElement, current: StickerOffset) => {
    const area = boundsRef.current?.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    if (!area) return { minX: current.x, maxX: current.x, minY: current.y, maxY: current.y };
    return { minX: current.x + area.left - box.left, maxX: current.x + area.right - box.right,
      minY: current.y + area.top - box.top, maxY: current.y + area.bottom - box.bottom };
  };
  const moveTo = (next: StickerOffset) => { offsetRef.current = next; setOffset(next); };
  useEffect(() => {
    const area = boundsRef.current, button = itemRef.current;
    if (!area || !button) return;
    let frame = 0;
    const clampToWall = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!area.clientWidth || !area.clientHeight) return;
        const current = offsetRef.current, range = limits(button, current);
        const next = { x: CLAMP(current.x, range.minX, range.maxX), y: CLAMP(current.y, range.minY, range.maxY) };
        if (Math.abs(next.x - current.x) > .5 || Math.abs(next.y - current.y) > .5) moveTo(next);
      });
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(clampToWall);
    observer?.observe(area); window.addEventListener("resize", clampToWall); clampToWall();
    return () => { observer?.disconnect(); window.removeEventListener("resize", clampToWall); cancelAnimationFrame(frame); };
  }, [boundsRef]);
  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    onLift();
    const start = offsetRef.current;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start, ...limits(event.currentTarget, start), moved: false };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Pointer capture is optional in embedded previews. */ }
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x, dy = event.clientY - current.y;
    if (!current.moved && Math.hypot(dx, dy) < 5) return;
    if (!current.moved) { current.moved = true; setDragging(true); }
    event.preventDefault();
    moveTo({ x: CLAMP(current.start.x + dx, current.minX, current.maxX), y: CLAMP(current.start.y + dy, current.minY, current.maxY) });
  };
  const endPointer = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null; setDragging(false);
    if (current.moved) {
      suppressClick.current = true;
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => { suppressClick.current = false; resetTimer.current = null; }, 300);
    }
    try { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* The browser may already have released capture. */ }
  };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const directions: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault(); event.stopPropagation(); onLift();
    const current = offsetRef.current, range = limits(event.currentTarget, current), step = event.shiftKey ? 20 : 8;
    moveTo({ x: CLAMP(current.x + direction[0] * step, range.minX, range.maxX), y: CLAMP(current.y + direction[1] * step, range.minY, range.maxY) });
  };
  const rotations = [-7, 5, -4, 7, -3, 4, -6, 3];
  return <button ref={itemRef} type="button" className="v9-sticker-pocket__item" data-cursor={dragging ? "drag" : "paper"} data-dragging={dragging || undefined} data-on-top={onTop || undefined}
    aria-label={label} aria-describedby="sticker-wall-instructions sticker-wall-keyboard"
    title={language === "zh" ? "拖动摆放，点按回到原处" : "Drag to arrange; click to return"}
    style={{ "--sticker-x": `${offset.x}px`, "--sticker-y": `${offset.y}px`, "--sticker-turn": `${rotations[index % rotations.length]}deg`, "--sticker-scale": index % 4 === 1 ? .9 : 1 } as CSSProperties}
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPointer} onPointerCancel={endPointer} onKeyDown={onKeyDown}
    onClick={(event) => { if (suppressClick.current) { suppressClick.current = false; event.preventDefault(); return; } onVisit(); }}>
    <img src={`/visuals/four-hearts-v9/${item.spec.name}.png`} alt="" loading="lazy" decoding="async" draggable={false} />
  </button>;
}

function StickerPocket({ rootRef, collected, total, toggleRef, reduced }: {
  rootRef: RootRef;
  collected: CollectedSticker[];
  total: number;
  toggleRef: RefObject<HTMLButtonElement | null>;
  reduced: boolean;
}) {
  const { language } = useLanguage();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [wallOpen, setWallOpen] = useState(false);
  const pocketRef = useRef<HTMLDivElement | null>(null);
  const wallItemsRef = useRef<HTMLDivElement | null>(null);
  const previousCount = useRef(collected.length);
  const [arrival, setArrival] = useState(0);
  const [topSticker, setTopSticker] = useState<string | null>(null);
  const [pocketPosition, setPocketPosition] = useState<"center" | "left" | "right" | "hidden">("center");
  const outsideClickGuard = useRef<{ target: Node; until: number } | null>(null);
  useEffect(() => {
    const guardClick = (event: MouseEvent) => {
      const guard = outsideClickGuard.current, target = event.target;
      outsideClickGuard.current = null;
      if (!guard || performance.now() > guard.until || !(target instanceof Node)) return;
      const sameTarget = target === guard.target || (target instanceof Element && target.contains(guard.target)) || (guard.target instanceof Element && guard.target.contains(target));
      if (sameTarget) { event.preventDefault(); event.stopImmediatePropagation(); }
    };
    document.addEventListener("click", guardClick, true);
    return () => document.removeEventListener("click", guardClick, true);
  }, []);
  useEffect(() => {
    const root = rootRef.current;
    const toggle = toggleRef.current;
    const mobile = window.matchMedia("(max-width: 680px) and (pointer: coarse)");
    if (!root || !toggle) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!mobile.matches || wallOpen || focused) { setPocketPosition("center"); return; }
      const y = toggle.getBoundingClientRect().top;
      const targets = Array.from(root.querySelectorAll<HTMLElement>("button, a[href], [role=button], p, h1, h2, h3, .footer-signature"))
        .filter((node) => !pocketRef.current?.contains(node) && !node.closest("[inert], [aria-hidden='true']"))
        .map((node) => ({ node, rect: node.getBoundingClientRect() }))
        .filter(({ node, rect }) => rect.width > 0 && rect.height > 0 && rect.bottom > y - 6 && rect.top < y + 52 && getComputedStyle(node).visibility !== "hidden")
        .map(({ rect }) => rect);
      const width = window.visualViewport?.width ?? window.innerWidth;
      const candidates = [["center", width / 2], ["right", width - 35], ["left", 35]] as const;
      const available = candidates.find(([, x]) => !targets.some((rect) => rect.right > x - 27 && rect.left < x + 27));
      setPocketPosition(available?.[0] ?? "hidden");
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    root.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    if (mobile.addEventListener) mobile.addEventListener("change", schedule); else mobile.addListener(schedule);
    schedule();
    return () => { root.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); window.visualViewport?.removeEventListener("resize", schedule); if (mobile.removeEventListener) mobile.removeEventListener("change", schedule); else mobile.removeListener(schedule); cancelAnimationFrame(frame); };
  }, [rootRef, toggleRef, wallOpen, focused]);
  useEffect(() => {
    if (collected.length > previousCount.current) setArrival((value) => value + 1);
    previousCount.current = collected.length;
  }, [collected.length]);
  const expanded = hovered || focused || wallOpen;
  const stickerNames: Record<string, { zh: string; en: string }> = {
    hearts: { zh: "四叶草", en: "Four hearts" }, whatif: { zh: "What if", en: "What if" },
    eyes: { zh: "眼睛", en: "Eyes" }, bubble: { zh: "泡泡", en: "Bubble" },
    hand: { zh: "指尖", en: "Pointing hand" }, lens: { zh: "放大镜", en: "Magnifying glass" },
    cat: { zh: "小猫", en: "Cat" }, ear: { zh: "耳朵", en: "Ear" },
    record: { zh: "唱片", en: "Record" }, jobs: { zh: "头像", en: "Portrait" },
    door: { zh: "小门", en: "Door" }, bloom: { zh: "花", en: "Flower" },
    impossible: { zh: "三角形", en: "Triangle" }, pixelheart: { zh: "像素心", en: "Pixel heart" },
  };
  const labels: Record<string, { zh: string; en: string }> = {
    index: { zh: "首页", en: "Index" },
    works: { zh: "作品", en: "Works" },
    journal: { zh: "手记", en: "Journal" },
    experience: { zh: "实习", en: "Experience" },
    education: { zh: "教育", en: "Education" },
    manifesto: { zh: "过程", en: "Process" },
    closing: { zh: "页尾", en: "Closing" },
  };

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (pocketRef.current?.contains(event.target as Node)) return;
      if (wallOpen && event.target instanceof Node) {
        outsideClickGuard.current = { target: event.target, until: performance.now() + 500 };
        event.preventDefault(); event.stopPropagation();
      }
      setWallOpen(false);
      setHovered(false);
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !wallOpen) return;
      event.preventDefault();
      setWallOpen(false);
      toggleRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", keyboard);
    };
  }, [wallOpen, toggleRef]);

  const returnToSticker = (item: CollectedSticker) => {
    const root = rootRef.current;
    if (!root) return;
    setWallOpen(false);
    setHovered(false);
    toggleRef.current?.focus({ preventScroll: true });
    root.scrollTo({
      top: CLAMP(item.returnScrollTop, 0, Math.max(0, root.scrollHeight - root.clientHeight)),
      behavior: reduced ? "instant" : "smooth",
    });
  };

  return (
    <div
      ref={pocketRef}
      className="v9-sticker-pocket"
      data-expanded={expanded ? "true" : undefined}
      data-wall-open={wallOpen ? "true" : undefined}
      data-position={pocketPosition}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => setFocused(event.target instanceof Element && event.target.matches(":focus-visible"))}
      onBlurCapture={(event) => { if (!event.relatedTarget || !pocketRef.current?.contains(event.relatedTarget as Node)) setFocused(false); }}
    >
      <section className="v9-sticker-pocket__tray" id="v9-sticker-pocket-tray" aria-label={language === "zh" ? "已收集的贴纸" : "Collected stickers"} hidden={!wallOpen}>
        <div className="v9-sticker-pocket__heading">
          <span className="v9-sticker-pocket__heading-copy"><strong>{language === "zh" ? "收好的贴纸" : "Collected stickers"}</strong><small id="sticker-wall-instructions">{language === "zh" ? "拖动摆放 · 点按回到原处" : "Drag to arrange · tap to return"}</small><span id="sticker-wall-keyboard" className="sr-only">{language === "zh" ? "使用方向键移动贴纸，按回车回到原处，按 Escape 关闭。" : "Use arrow keys to move a sticker, Enter to return, and Escape to close."}</span></span>
          <button className="v9-sticker-pocket__close" type="button" aria-label={language === "zh" ? "关闭贴纸墙" : "Close sticker wall"} onClick={() => { setWallOpen(false); toggleRef.current?.focus({ preventScroll: true }); }}>×</button>
        </div>
        {collected.length ? <div className="v9-sticker-pocket__items" ref={wallItemsRef}>
          {collected.map((item, index) => {
            const section = labels[item.sectionId] ?? { zh: "页面", en: "page" };
            const name = stickerNames[item.spec.name] ?? { zh: "贴纸", en: "Sticker" };
            const label = language === "zh" ? `${name.zh}，回到${section.zh}` : `${name.en}, return to ${section.en}`;
            return <StickerWallItem key={item.spec.name} item={item} index={index} label={label} language={language} boundsRef={wallItemsRef} onVisit={() => returnToSticker(item)} onLift={() => setTopSticker(item.spec.name)} onTop={topSticker === item.spec.name} />;
          })}
        </div> : <p className="v9-sticker-pocket__empty">{language === "zh" ? "继续向下浏览，贴纸会一枚枚收进来。" : "Keep scrolling and the stickers will find their way in."}</p>}
      </section>
      <button ref={toggleRef} className="v9-sticker-pocket__toggle" type="button" aria-hidden={pocketPosition === "hidden" || undefined} tabIndex={pocketPosition === "hidden" ? -1 : undefined} aria-expanded={wallOpen} aria-controls="v9-sticker-pocket-tray" aria-label={language === "zh" ? `${wallOpen ? "关闭" : "打开"}贴纸墙，已收集 ${collected.length} / ${total}` : `${wallOpen ? "Close" : "Open"} sticker wall, ${collected.length} of ${total} collected`} title={language === "zh" ? "贴纸墙" : "Sticker wall"} onClick={() => setWallOpen((value) => !value)}>
        <span className="v9-sticker-pocket__mark" aria-hidden="true"><svg key={arrival} className={arrival ? "v9-sticker-pocket__arrival" : undefined} viewBox="-100 -100 200 200"><use href="#clover" x="-100" y="-100" width="200" height="200" /></svg></span>
        <span className="v9-sticker-pocket__label">{language === "zh" ? "贴纸" : "Stickers"}</span>
        <span className="v9-sticker-pocket__count" aria-hidden="true">{collected.length} / {total}</span>
      </button>
    </div>
  );
}

const SHOTS = [
  { label: { en: "01 / Collect", zh: "01 / 收集" }, kicker: { en: "Collect / 01", zh: "收集 / 01" }, title: { en: "I start with\nwhat I don’t know.", zh: "我常从\n不懂的地方开始。" }, copy: { en: "A qiaopi letter, a street, a question about AI at work.", zh: "一封侨批、一条街，或一个关于 AI 如何参与工作的疑问。" } },
  { label: { en: "02 / Observe", zh: "02 / 观察" }, kicker: { en: "Observe / 02", zh: "观察 / 02" }, title: { en: "Look a little\ncloser.", zh: "再多看一会儿。" }, copy: { en: "There’s usually more going on than I notice at first.", zh: "多看一会儿，常能发现第一眼漏掉的东西。" } },
  { label: { en: "03 / Expand", zh: "03 / 延展" }, kicker: { en: "Expand / 03", zh: "延展 / 03" }, title: { en: "Make something\nsmall enough to try.", zh: "先做一个\n能试试的小东西。" }, copy: { en: "I learn what I’m really asking once there’s something to try.", zh: "做成原型以后，我才看得清自己真正想问什么。" } },
  { label: { en: "04 / Connect", zh: "04 / 连接" }, kicker: { en: "Connect / 04", zh: "连接 / 04" }, title: { en: "Let the question\nlead me elsewhere.", zh: "顺着问题，\n去别处看看。" }, copy: { en: "An idea from another field can change how I see the work in front of me.", zh: "来自别处的想法，有时会让我重新看眼前的问题。" } },
  { label: { en: "05 / Feel", zh: "05 / 感受" }, kicker: { en: "Feel / 05", zh: "感受 / 05" }, title: { en: "Remember who will\nuse the thing.", zh: "记得真正要用它的，\n是一个人。" }, copy: { en: "I want the interface to make sense to the person on the other side—and leave them room to choose.", zh: "我希望界面能让屏幕另一边的人看明白，也能自己做主。" } },
  { label: { en: "06 / Wonder", zh: "06 / 惊奇" }, kicker: { en: "Wonder / 06", zh: "惊奇 / 06" }, title: { en: "Some questions can\nstay open.", zh: "有些问题可以\n先放一放。" }, copy: { en: "I don’t have to turn every thought into a neat conclusion.", zh: "不是每个念头，都得马上整理成结论。" } },
  { label: { en: "07 / Rest", zh: "07 / 生长" }, kicker: { en: "Rest / 07", zh: "生长 / 07" }, title: { en: "Keep looking\naround.", zh: "继续往外\n看看。" }, copy: { en: "There’s always something I haven’t noticed yet.", zh: "总还有些没注意到的东西，等我再看一眼。" } },
] as const;

function Manifesto({ rootRef, active, onSkip }: { rootRef: RootRef; active: boolean; onSkip: () => void }) {
  const { language } = useLanguage();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentChapter, setCurrentChapter] = useState(0);
  const pointerRef = useRef({ x: -100, y: -100, inside: false });
  useEffect(() => {
    const root = rootRef.current, section = sectionRef.current, sticky = stickyRef.current, canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!active || !root || !section || !sticky || !canvas || !context || reduced) return;
    let width = 0, height = 0, dpr = 1, particles: any[] = [], seed = 173, progress = 0, pose = 0, previousTime = performance.now(), velocity = 0, lastScroll = root.scrollTop, initialized = false, chapter = -1, frame = 0;
    const schedule = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const colors = ["#899b79", "#bc9195", "#8da3b8", "#bca16c"], letters = ".:+*#@/<>01";
    const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const maskPoints = () => {
      const c = document.createElement("canvas"); c.width = c.height = 220; const g = c.getContext("2d")!; g.translate(110, 110);
      const sets: [number, number][][] = [];
      for (const path of PATHS) { g.clearRect(-110, -110, 220, 220); g.fillStyle = "#000"; g.fill(new Path2D(path)); const pixels = g.getImageData(0, 0, 220, 220).data, points: [number, number][] = []; for (let y = 0; y < 220; y += 3) for (let x = 0; x < 220; x += 3) if (pixels[(y * 220 + x) * 4 + 3] > 180) points.push([(x - 110) / 100, (y - 110) / 100]); sets.push(points); }
      return sets;
    };
    const textPoints = () => {
      const c = document.createElement("canvas"); c.width = 650; c.height = 250; const g = c.getContext("2d")!; g.fillStyle = "black"; g.font = "600 225px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("feel", 325, 125);
      const pixels = g.getImageData(0, 0, 650, 250).data, points: [number, number][] = []; for (let y = 0; y < 250; y += 3) for (let x = 0; x < 650; x += 3) if (pixels[(y * 650 + x) * 4 + 3] > 180) points.push([x / 650 - .5, y / 250 - .5]); return points;
    };
    const masks = maskPoints(), word = textPoints();
    const resize = () => {
      const rect = sticky.getBoundingClientRect(); width = rect.width; height = rect.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); context.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 173; const n = width < 700 ? 520 : Math.min(1500, Math.round(width * height / 720)), cols = Math.ceil(Math.sqrt(n * width / Math.max(height, 1))), rows = Math.ceil(n / cols);
      particles = Array.from({ length: n }, (_, i) => { const u = rand(), v = rand(), a = rand() * Math.PI * 2, r = Math.sqrt(rand()), q = i % 4; return { x: u * width, y: v * height, u, v, a, r, q, ch: letters[Math.floor(rand() * letters.length)], gx: (i % cols + .5) / cols, gy: (Math.floor(i / cols) + .5) / rows, mp: masks[q][Math.floor(rand() * masks[q].length)], wp: word[Math.floor(rand() * word.length)], sz: .55 + rand() * 1.4 }; });
      initialized = false;
    };
    const target = (p: any, scene: number): [number, number, number, number, number] => {
      const mobile = width < 700, radius = Math.min(width * .23, height * .37), X = width * (mobile ? .5 : .74), Y = height * (mobile ? .34 : .5);
      const { a, r, u, v, q } = p; let rad = 0, tx = 0, ty = 0, length = 0, alpha = .6, kind = 0;
      switch (scene) {
        case 0: tx = width * (.38 + .65 * u); ty = height * (.40 + .24 * Math.sin(u * 5.7 + q * .16) + (v - .5) * .24); length = 3 + 10 * r; alpha = .15 + .48 * r; break;
        case 1: tx = width * p.gx; ty = height * p.gy; alpha = .13 + .42 * Math.abs(Math.sin(u * 8 + v * 7)); kind = 1; break;
        case 2: rad = (.12 + .99 * Math.pow(u, .52)) * Math.hypot(width, height) * .64; tx = width * .5 + Math.cos(a) * rad; ty = height * .49 + Math.sin(a) * rad; length = (48 + 235 * r) * (.42 + u); alpha = .18 + .48 * r; kind = 2; break;
        case 3: rad = (.45 + p.q * .145) * radius; tx = width * .50 + Math.cos(a) * rad * 1.63 + (u - .5) * 24; ty = height * .49 + Math.sin(a) * rad * .57 + (v - .5) * 17; length = 4 + 12 * r; alpha = .22 + .42 * r; kind = 3; break;
        case 4: tx = X + p.wp[0] * Math.min(width * .56, height * 1.35); ty = Y + p.wp[1] * Math.min(height * .48, width * .24); alpha = .27 + .55 * r; kind = 1; break;
        case 5: tx = width * p.gx; ty = height * (.52 + .19 * Math.sin(p.gx * 7 + p.q * .16) + (p.gy - .5) * .68); alpha = .13 + .49 * Math.abs(Math.sin(u * 10 + v * 3)); kind = 1; break;
        default: tx = X + p.mp[0] * radius; ty = Y + p.mp[1] * radius; alpha = .28 + .52 * r; kind = 1;
      }
      return [tx, ty, length, alpha, kind];
    };
    const render = (dt: number) => {
      const sectionBounds = section.getBoundingClientRect(), rootBounds = root.getBoundingClientRect(), top = parseFloat(getComputedStyle(sticky).top) || 0;
      const range = Math.max(1, section.offsetHeight - sticky.offsetHeight);
      progress = SAT((top - (sectionBounds.top - rootBounds.top)) / range);
      const goal = progress * 6; if (!initialized) { pose = goal; initialized = true; } else pose += (goal - pose) * (1 - Math.exp(-15 * dt));
      const position = pose, k = Math.min(6, Math.floor(position)), local = position - k, mix = EASE(SAT((local - .55) / .45)), next = Math.min(6, k + 1), chapterIndex = mix > .5 ? next : k;
      if (chapter !== chapterIndex) {
        chapter = chapterIndex; setCurrentChapter(chapterIndex);
        // Particle scenes blend with scroll; reading copy always settles on one chapter.
        root.querySelectorAll<HTMLElement>(".cine-shot").forEach((shot, i) => {
          const selected = i === chapterIndex;
          shot.setAttribute("aria-hidden", String(!selected));
          shot.style.opacity = selected ? "1" : "0";
          shot.style.transform = selected ? "translate3d(0,0,0)" : `translate3d(0,${i < chapterIndex ? -18 : 18}px,0)`;
          shot.style.visibility = selected ? "visible" : "hidden";
        });
        root.querySelectorAll<HTMLElement>(".cine-dot").forEach((dot, i) => dot.setAttribute("aria-current", i === chapterIndex ? "step" : "false"));
      }
      context.clearRect(0, 0, width, height); const mx = pointerRef.current.x, my = pointerRef.current.y; context.lineCap = "round"; context.font = `${width < 700 ? 15 : 23}px monospace`; context.textAlign = "center"; context.textBaseline = "middle";
      for (const particle of particles) {
        const a = target(particle, k), b = target(particle, next); let tx = LERP(a[0], b[0], mix), ty = LERP(a[1], b[1], mix); let length = LERP(a[2], b[2], mix), alpha = LERP(a[3], b[3], mix), kind = mix < .5 ? a[4] : b[4];
        const dx = tx - mx, dy = ty - my, distance = Math.hypot(dx, dy), radius = chapterIndex === 5 ? 180 : chapterIndex === 2 ? 130 : 115;
        const force = pointerRef.current.inside && !reduced ? Math.pow(Math.max(0, 1 - distance / radius), 2) : 0;
        if (force && distance > 1) { const strength = chapterIndex === 5 ? 78 : chapterIndex === 2 ? 48 : 28; tx += dx / distance * force * strength; ty += dy / distance * force * strength; alpha *= 1 - force * .82; }
        const gx = (tx - width * .5) / (Math.min(width, height) * .32), gy = (ty - height * .49) / (Math.min(width, height) * .32); let holes = 0;
        for (const [ox, oy] of [[-.42, -.42], [.42, -.42], [-.42, .42], [.42, .42]]) holes = Math.max(holes, 1 - EASE((Math.hypot(gx - ox, gy - oy) - .38) / .16));
        const gridWeight = (k === 1 ? 1 - mix : 0) + (next === 1 ? mix : 0); alpha *= 1 - holes * gridWeight * .96;
        const center = (k === 2 ? 1 - mix : 0) + (next === 2 ? mix : 0); alpha *= 1 - center * .9 * (1 - EASE((Math.hypot((tx - width * .5) / (width * .38), (ty - height * .49) / (height * .26)) - .58) / .55));
        length += Math.min(1, Math.abs(velocity) / 1700) * length * .25; particle.x = tx; particle.y = ty;
        context.globalAlpha = SAT(alpha * (chapterIndex === 2 ? .75 : .68)); context.fillStyle = context.strokeStyle = colors[particle.q];
        if (length > 2.5) { const angle = chapterIndex === 2 ? Math.atan2(ty - height * .49, tx - width * .5) : chapterIndex === 3 ? Math.atan2((ty - height * .49) * 3, -(tx - width * .5)) + .5 : Math.sin(particle.u * 7) * .75; context.lineWidth = chapterIndex === 2 ? Math.max(2.4, particle.sz * 2.1) : Math.max(.8, particle.sz * 1.05); context.beginPath(); context.moveTo(tx, ty); context.lineTo(tx + Math.cos(angle) * length, ty + Math.sin(angle) * length); context.stroke(); }
        else if (kind === 1 && particle.u > .24) context.fillText(particle.ch, tx, ty);
        else { context.beginPath(); context.arc(tx, ty, particle.sz * .85, 0, Math.PI * 2); context.fill(); }
      }
      context.globalAlpha = 1;
    };
    const tick = (time: number) => {
      frame = 0;
      const dt = Math.min(.05, (time - previousTime) / 1000 || .016); previousTime = time;
      const delta = root.scrollTop - lastScroll; velocity += (delta / Math.max(.016, dt) - velocity) * (1 - Math.exp(-9 * dt)); lastScroll = root.scrollTop;
      const rect = section.getBoundingClientRect();
      if (rect.top < root.clientHeight && rect.bottom > 0) {
        render(dt);
        if (Math.abs(progress * 6 - pose) > .001 || Math.abs(velocity) > 1) schedule();
      }
    };
    resize(); const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { resize(); schedule(); }); resizeObserver?.observe(sticky);
    const pointer = (event: PointerEvent) => { if (event.pointerType === "mouse") { const bounds = sticky.getBoundingClientRect(); pointerRef.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top, inside: true }; schedule(); } };
    const enter = (event: PointerEvent) => { pointerRef.current.inside = event.pointerType === "mouse"; schedule(); };
    const leave = () => { pointerRef.current.inside = false; schedule(); };
    sticky.addEventListener("pointermove", pointer); sticky.addEventListener("pointerenter", enter); sticky.addEventListener("pointerleave", leave);
    root.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => { resizeObserver?.disconnect(); root.removeEventListener("scroll", schedule); sticky.removeEventListener("pointermove", pointer); sticky.removeEventListener("pointerenter", enter); sticky.removeEventListener("pointerleave", leave); cancelAnimationFrame(frame); context.clearRect(0, 0, width, height); };
  }, [active, reduced, rootRef]);
  const scrollToChapter = (index: number) => {
    const root = rootRef.current, section = sectionRef.current, sticky = stickyRef.current;
    if (!root || !section || !sticky) return;
    const bounds = section.getBoundingClientRect(), rootBounds = root.getBoundingClientRect(), top = parseFloat(getComputedStyle(sticky).top) || 0, range = Math.max(1, section.offsetHeight - sticky.offsetHeight);
    root.scrollTo({ top: root.scrollTop + bounds.top - rootBounds.top - top + range * index / 6, behavior: reduced ? "instant" : "smooth" });
  };
  return (
    <section ref={sectionRef} id="manifesto" className={`manifesto${reduced ? " reduced" : ""}`} aria-label={language === "zh" ? "设计理念" : "Design manifesto"}>
      <div ref={stickyRef} className="manifest-sticky" data-shot={currentChapter} data-cursor="field">
        <canvas ref={canvasRef} id="field" aria-hidden="true" />
        <div className="cine-grid" aria-hidden="true"><i>＋</i><i>＋</i><i>＋</i><i>＋</i><i>＋</i></div>
        <div id="stickers" className="sticker-field" aria-hidden="true" />
        <div className="cine-top"><span id="chapter" className="eyebrow">{SHOTS[currentChapter].label[language]}</span><button className="cine-skip" type="button" data-cursor="link" onClick={onSkip}><span>{language === "zh" ? "到页尾" : "To the footer"}</span><span className="cine-skip__arrow" aria-hidden="true">↓</span></button></div>
        <div className="cine-reel">
          {SHOTS.map((shot, index) => <article key={shot.label.en} className={`cine-shot s${index}`} aria-hidden={!reduced && index !== currentChapter} style={{ opacity: index === 0 ? 1 : undefined }}><div className="shot-kicker">{shot.kicker[language]}</div><h2>{shot.title[language]}</h2><p>{shot.copy[language]}</p>{index === 3 && <><span className="cine-annotation a">{language === "zh" ? "人" : "People"}</span><span className="cine-annotation b">{language === "zh" ? "技术" : "Technology"}</span><span className="cine-annotation c">{language === "zh" ? "情境" : "Context"}</span><span className="cine-annotation d">{language === "zh" ? "体验" : "Experience"}</span></>}</article>)}
        </div>
        <div className="cine-bottom"><div className="cine-steps" role="group" aria-label={language === "zh" ? "理念章节导航" : "Manifesto chapters"}>{SHOTS.map((shot, index) => <button key={shot.label.en} className="cine-dot" type="button" data-cursor="nav" aria-label={shot.label[language]} aria-current={index === currentChapter ? "step" : "false"} onClick={() => scrollToChapter(index)} />)}</div></div>
      </div>
    </section>
  );
}

function SiteCursor({ rootRef, active }: { rootRef: RootRef; active: boolean }) {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const root = rootRef.current, cursor = cursorRef.current;
    if (!active || !root || !cursor || reduced || !window.matchMedia("(pointer:fine) and (hover:hover)").matches) return;
    let x = -100, y = -100, currentX = x, currentY = y, frame = 0;
    const glyph = cursor.querySelector("span")!;
    const move = (event: PointerEvent) => {
      x = event.clientX; y = event.clientY;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor]") : null;
      let next = target?.dataset.cursor ?? "";
      if (next === "field" && event.target instanceof Element && event.target.closest(".sticker")) next = "drag";
      const wasVisible = cursor.classList.contains("show");
      cursor.dataset.mode = next; cursor.dataset.shot = target?.dataset.shot ?? ""; cursor.classList.toggle("show", Boolean(next));
      if (next) {
        if (!wasVisible) { currentX = x; currentY = y; }
        if (!frame) frame = requestAnimationFrame(tick);
      } else { cancelAnimationFrame(frame); frame = 0; }
      glyph.textContent = ({ zoom: "⊕", paper: "⌑", file: "↓", folder: "⌑", portal: "↗︎", field: "·", clover: "✤", link: "↗︎", nav: "✳", brush: "✧", drag: "↔", badge: "↶" } as Record<string, string>)[next] ?? "";
    };
    const leave = () => { cursor.classList.remove("show"); cancelAnimationFrame(frame); frame = 0; };
    const tick = () => {
      frame = 0; currentX += (x - currentX) * .3; currentY += (y - currentY) * .3;
      cursor.style.transform = `translate(${currentX - 18}px,${currentY - 18}px)`;
      if (Math.abs(x - currentX) > .15 || Math.abs(y - currentY) > .15) frame = requestAnimationFrame(tick);
    };
    root.addEventListener("pointermove", move); root.addEventListener("pointerleave", leave);
    return () => { root.removeEventListener("pointermove", move); root.removeEventListener("pointerleave", leave); cancelAnimationFrame(frame); cursor.classList.remove("show"); cursor.dataset.mode = ""; cursor.dataset.shot = ""; };
  }, [active, reduced, rootRef]);
  return <div ref={cursorRef} className="cursor" aria-hidden="true"><span /></div>;
}

interface IndexV9PageProps {
  rootRef: RootRef;
  active: boolean;
  featuredEntries: readonly ArchiveEntry[];
  allProjectEntries: readonly ArchiveEntry[];
  allProjects: ReactNode;
  articles: readonly JournalArticle[];
  onProjectOpen: (entry: ArchiveEntry, origin?: ThemeZoomOrigin) => void;
  onQuickReadOpen: (page: QuickReadPageId, educationFolder?: EducationFolderId) => void;
  onJournalOpen: (id: string, trigger: HTMLButtonElement) => void;
  onRoomOpen: () => void;
  onRoomPreload: () => void;
  roomEntryRef?: RefObject<HTMLButtonElement | null>;
  onNavigate: (id: string) => void;
}

export function IndexV9Page({ rootRef, active, featuredEntries, allProjectEntries, allProjects, articles, onProjectOpen, onQuickReadOpen, onJournalOpen, onRoomOpen, onRoomPreload, roomEntryRef, onNavigate }: IndexV9PageProps) {
  const { language, setLanguage, copy } = useLanguage();
  const reduced = useReducedMotion();
  const [languageWipe, setLanguageWipe] = useState<"en" | "zh" | null>(null);
  const languageTimerRef = useRef<number | null>(null);
  const languageFinishTimerRef = useRef<number | null>(null);
  useEffect(() => () => {
    if (languageTimerRef.current !== null) window.clearTimeout(languageTimerRef.current);
    if (languageFinishTimerRef.current !== null) window.clearTimeout(languageFinishTimerRef.current);
  }, []);
  useEffect(() => {
    if (!reduced || !languageWipe) return;
    if (languageTimerRef.current !== null) window.clearTimeout(languageTimerRef.current);
    if (languageFinishTimerRef.current !== null) window.clearTimeout(languageFinishTimerRef.current);
    languageTimerRef.current = null;
    languageFinishTimerRef.current = null;
    setLanguage(languageWipe);
    setLanguageWipe(null);
  }, [languageWipe, reduced, setLanguage]);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const trackPositionRef = useRef<{ signature: string; index: number } | null>(null);
  const glideFrameRef = useRef(0);
  const journalRef = useRef<HTMLDivElement | null>(null);
  const badgeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [imageEntry, setImageEntry] = useState<ArchiveEntry | null>(null);
  const [sectionDialog, setSectionDialog] = useState<"works" | "journal" | null>(null);
  const directoryReturnRef = useRef<{ kind: "works" | "journal"; target: HTMLElement } | null>(null);
  const directoryFocusRef = useRef<HTMLElement | null>(null);
  const worksActionRef = useRef<HTMLButtonElement | null>(null);
  const journalActionRef = useRef<HTMLButtonElement | null>(null);
  const [roomTransition, setRoomTransition] = useState(false);
  const [roomOrigin, setRoomOrigin] = useState({ x: 0, y: 0 });
  const [chapter, setChapter] = useState("index");
  const [languageHintDismissed, setLanguageHintDismissed] = useState(false);
  const onImageClose = useCallback(() => setImageEntry(null), []);
  const switchLanguage = useCallback((nextLanguage: "en" | "zh") => {
    if (languageWipe) return;
    setLanguageHintDismissed(true);
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setLanguage(nextLanguage); return; }
    setLanguageWipe(nextLanguage);
    // Change the copy after the brush has covered the page, before the wash lifts.
    languageTimerRef.current = window.setTimeout(() => { setLanguage(nextLanguage); languageTimerRef.current = null; }, 730);
    languageFinishTimerRef.current = window.setTimeout(() => { setLanguageWipe(null); languageFinishTimerRef.current = null; }, 1250);
  }, [languageWipe, reduced, setLanguage]);
  const projects = featuredEntries.length ? featuredEntries : allProjectEntries.slice(0, 3);
  const projectSignature = projects.map((entry) => entry.id).join("|");
  const carouselSlides = projects.length > 1
    ? [
        { entry: projects[projects.length - 1]!, index: projects.length - 1, key: `loop-before-${projects[projects.length - 1]!.id}` },
        ...projects.map((entry, index) => ({ entry, index, key: entry.id })),
        { entry: projects[0]!, index: 0, key: `loop-after-${projects[0]!.id}` },
      ]
    : projects.map((entry, index) => ({ entry, index, key: entry.id }));
  const journalList = articles;
  const [previewArticle, setPreviewArticle] = useState<string | null>(null);
  useEffect(() => {
    if (!active || !previewArticle) return;
    const dismiss = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || event.target.closest(".journal-grid .note")) return;
      setPreviewArticle(null);
    };
    document.addEventListener("pointerdown", dismiss, true);
    return () => document.removeEventListener("pointerdown", dismiss, true);
  }, [active, previewArticle]);
  const setExperienceBadgeRef = useCallback((element: HTMLButtonElement | null) => { badgeRefs.current[0] = element; }, []);
  const closeSectionDialog = (kind: "works" | "journal") => {
    setSectionDialog(null);
    if (!active || directoryReturnRef.current) return;
    const target = kind === "works" ? worksActionRef.current : journalActionRef.current;
    requestAnimationFrame(() => {
      if (target?.isConnected && !target.closest("[inert]")) target.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    if (!active || !directoryReturnRef.current) return;
    const { kind, target } = directoryReturnRef.current;
    directoryReturnRef.current = null;
    directoryFocusRef.current = target;
    setSectionDialog(kind);
  }, [active]);
  useEffect(() => {
    if (!sectionDialog || !directoryFocusRef.current) return;
    const target = directoryFocusRef.current;
    directoryFocusRef.current = null;
    const frame = requestAnimationFrame(() => { if (target.isConnected) target.focus({ preventScroll: true }); });
    return () => cancelAnimationFrame(frame);
  }, [sectionDialog]);

  useEffect(() => {
    const root = rootRef.current;
    if (!active || !root) return;
    const ids = ["index", "works", "journal", "experience", "education", "manifesto"];
    const sections = ids.map((id) => root.querySelector<HTMLElement>(`#${id}`)).filter((section): section is HTMLElement => Boolean(section));
    const update = () => { const top = root.getBoundingClientRect().top; let selected = "index"; for (const section of sections) if (section.getBoundingClientRect().top - top < root.clientHeight * .37) selected = section.id; setChapter(selected); };
    root.addEventListener("scroll", update, { passive: true }); update();
    return () => root.removeEventListener("scroll", update);
  }, [active, rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!active || !root || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => { for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); } }, { root, threshold: .12 });
    root.querySelectorAll<HTMLElement>(".reveal").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [active, rootRef, projects.length, journalList.length]);

  useEffect(() => {
    const rail = journalRef.current;
    if (!active || !rail) return;
    let drag: { id: number; x: number; start: number; moved: boolean } | null = null;
    let suppressClick = false;
    let suppressTimer = 0;
    const down = (event: PointerEvent) => {
      if (!window.matchMedia("(pointer:fine) and (hover:hover)").matches || event.pointerType !== "mouse" || event.button !== 0 ) return;
      drag = { id: event.pointerId, x: event.clientX, start: rail.scrollLeft, moved: false };
    };
    const move = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const delta = event.clientX - drag.x;
      if (!drag.moved && Math.abs(delta) > 7) {
        drag.moved = true;
        rail.setPointerCapture(event.pointerId);
        rail.classList.add("is-dragging");
      }
      if (drag.moved) { rail.scrollLeft = drag.start - delta; event.preventDefault(); }
    };
    const up = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      if (drag.moved) {
        suppressClick = true;
        window.clearTimeout(suppressTimer);
        suppressTimer = window.setTimeout(() => { suppressClick = false; }, 180);
      }
      if (rail.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
      drag = null;
      rail.classList.remove("is-dragging");
    };
    const click = (event: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const wheel = (event: WheelEvent) => {
      if (event.shiftKey && !event.ctrlKey && !event.metaKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.preventDefault();
        rail.scrollLeft += event.deltaY;
      }
    };
    const keydown = (event: KeyboardEvent) => {
      if (event.target !== rail || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      rail.scrollBy({ left: (event.key === "ArrowRight" ? 1 : -1) * rail.clientWidth * .72, behavior: reduced ? "instant" : "smooth" });
    };
    rail.addEventListener("pointerdown", down);
    rail.addEventListener("pointermove", move);
    rail.addEventListener("pointerup", up);
    rail.addEventListener("pointercancel", up);
    rail.addEventListener("click", click, true);
    rail.addEventListener("wheel", wheel, { passive: false });
    rail.addEventListener("keydown", keydown);
    return () => {
      window.clearTimeout(suppressTimer);
      rail.removeEventListener("pointerdown", down);
      rail.removeEventListener("pointermove", move);
      rail.removeEventListener("pointerup", up);
      rail.removeEventListener("pointercancel", up);
      rail.removeEventListener("click", click, true);
      rail.removeEventListener("wheel", wheel);
      rail.removeEventListener("keydown", keydown);
      rail.classList.remove("is-dragging");
    };
  }, [active, reduced, journalList.length]);

  useEffect(() => {
    if (!active || reduced) return;
    const pendulums = badgeRefs.current.map((element, index) => element ? { element, index, x: 0, v: 0, goal: 0, seen: false } : null).filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    let frame = 0, previous = performance.now();
    const schedule = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const enter = (p: typeof pendulums[number]) => (event: PointerEvent) => { if (event.pointerType === "mouse") { p.v += 108; p.goal = 3; schedule(); } };
    const move = (p: typeof pendulums[number]) => (event: PointerEvent) => { if (event.pointerType !== "mouse") return; const r = p.element.getBoundingClientRect(); p.goal = CLAMP((event.clientX - r.left - r.width / 2) / r.width * 15, -8, 8); schedule(); };
    const leave = (p: typeof pendulums[number]) => () => { p.goal = 0; p.v -= 42; schedule(); };
    const click = (p: typeof pendulums[number]) => () => { p.v += p.index % 2 ? 65 : -65; schedule(); };
    const listeners = pendulums.map((p) => {
      const onEnter = enter(p), onMove = move(p), onLeave = leave(p), onClick = click(p);
      p.element.addEventListener("pointerenter", onEnter);
      p.element.addEventListener("pointermove", onMove);
      p.element.addEventListener("pointerleave", onLeave);
      p.element.addEventListener("click", onClick);
      return { p, onEnter, onMove, onLeave, onClick };
    });
    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(.05, (now - previous) / 1000 || .016); previous = now;
      let moving = false;
      for (const p of pendulums) {
        if (!p.seen) continue;
        p.v += (64 * (p.goal - p.x) - 7.8 * p.v) * dt; p.x += p.v * dt;
        if (Math.abs(p.goal - p.x) < .02 && Math.abs(p.v) < .15) { p.x = p.goal; p.v = 0; }
        else moving = true;
        p.element.style.setProperty("--swing", `${p.x.toFixed(2)}deg`);
      }
      if (moving) schedule();
    };
    const root = rootRef.current;
    const syncVisibility = () => {
      const bounds = root?.getBoundingClientRect();
      for (const p of pendulums) {
        const rect = p.element.getBoundingClientRect();
        const visible = rect.top < (bounds?.bottom ?? window.innerHeight) && rect.bottom > (bounds?.top ?? 0);
        if (visible && !p.seen) { p.seen = true; p.v = 45 + p.index * 17; schedule(); }
        else if (!visible && p.seen) { p.seen = false; p.x = p.v = 0; p.element.style.setProperty("--swing", "0deg"); }
      }
    };
    root?.addEventListener("scroll", syncVisibility, { passive: true });
    window.addEventListener("resize", syncVisibility); syncVisibility();
    return () => {
      root?.removeEventListener("scroll", syncVisibility); window.removeEventListener("resize", syncVisibility);
      cancelAnimationFrame(frame);
      listeners.forEach(({ p, onEnter, onMove, onLeave, onClick }) => {
        p.element.removeEventListener("pointerenter", onEnter);
        p.element.removeEventListener("pointermove", onMove);
        p.element.removeEventListener("pointerleave", onLeave);
        p.element.removeEventListener("click", onClick);
        p.element.style.removeProperty("--swing");
      });
    };
  }, [active, reduced, projects.length, rootRef]);

  const scrollTo = (id: string) => onNavigate(id);
  const navItems = [["works", language === "zh" ? "作品" : "Works"], ["journal", language === "zh" ? "手记" : "Journal"], ["experience", language === "zh" ? "实习" : "Experience"], ["education", language === "zh" ? "教育" : "Education"]] as const;
  const startRoomEntry = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (roomTransition) return;
    onRoomPreload();
    if (reduced) { onRoomOpen(); return; }
    const bounds = event.currentTarget.getBoundingClientRect();
    setRoomOrigin({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height - 2 });
    setRoomTransition(true);
  };
  const getSlideIndex = (track: HTMLElement, cards: HTMLElement[]) => {
    if (!cards.length) return 0;
    const firstLeft = cards[0].offsetLeft;
    return cards.reduce((best, card, index) => Math.abs(card.offsetLeft - firstLeft - track.scrollLeft) < Math.abs(cards[best].offsetLeft - firstLeft - track.scrollLeft) ? index : best, 0);
  };
  const normalizeCarousel = (track: HTMLElement) => {
    if (projects.length < 2) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>(".work"));
    const selected = getSlideIndex(track, cards);
    const realIndex = selected === 0 ? projects.length : selected === cards.length - 1 ? 1 : -1;
    if (realIndex >= 0) track.scrollLeft = cards[realIndex].offsetLeft - cards[0].offsetLeft;
  };
  const scrollCard = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track || !projects.length) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>(".work"));
    const current = getSlideIndex(track, cards);
    let destination = current + direction;
    if (projects.length > 1 && current === 0 && direction < 0) destination = projects.length - 1;
    else if (projects.length > 1 && current === cards.length - 1 && direction > 0) destination = 2;
    glideRail(CLAMP(destination, 0, cards.length - 1), 0);
  };
  const glideRail = (targetIndex: number, initial = 0) => {
    const track = trackRef.current;
    if (!track) return;
    if (glideFrameRef.current) cancelAnimationFrame(glideFrameRef.current);
    glideFrameRef.current = 0;
    track.classList.remove("is-coasting");
    const cards = Array.from(track.querySelectorAll<HTMLElement>(".work"));
    if (!cards.length) return;
    const target = cards[CLAMP(targetIndex, 0, cards.length - 1)];
    const goal = Math.min(target.offsetLeft - cards[0].offsetLeft, track.scrollWidth - track.clientWidth), start = track.scrollLeft, delta = goal - start;
    if (reduced || Math.abs(delta) < 1) { track.scrollLeft = goal; normalizeCarousel(track); return; }
    const begin = performance.now(), duration = CLAMP(390 + Math.abs(delta) * .24, 390, 650), slope = CLAMP(initial * duration / 1000 / (delta || 1), 0, 2.4);
    track.classList.add("is-coasting");
    const step = (time: number) => { const u = SAT((time - begin) / duration), easing = slope * u + (3 - 2 * slope) * u * u + (slope - 2) * u * u * u; track.scrollLeft = start + delta * easing; if (u >= 1) { track.scrollLeft = goal; track.classList.remove("is-coasting"); normalizeCarousel(track); glideFrameRef.current = 0; } else glideFrameRef.current = requestAnimationFrame(step); };
    glideFrameRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !active) return;
    let drag: null | { id: number; x: number; y: number; start: number; last: number; time: number; velocity: number; moved: boolean } = null;
    let suppress = false, suppressTimer = 0, animation = 0, settleTimer = 0, lastWidth = 0;
    const renderArc = () => {
      const width = track.clientWidth;
      const beforeResize = Array.from(track.querySelectorAll<HTMLElement>(".work"));
      const selectedBeforeResize = getSlideIndex(track, beforeResize);
      const slotRatio = width < 650 ? .92 : .32;
      const slotWidth = Math.round(width * slotRatio);
      track.style.setProperty("--slot", `${slotWidth}px`);
      track.style.setProperty("--edge", `${Math.max(0, (width - slotWidth) / 2)}px`);
      const cards = Array.from(track.querySelectorAll<HTMLElement>(".work"));
      if (lastWidth && width !== lastWidth && cards.length > 1) track.scrollLeft = cards[CLAMP(selectedBeforeResize, 0, cards.length - 1)].offsetLeft - cards[0].offsetLeft;
      lastWidth = width;
      const mid = track.scrollLeft + width / 2;
      // Give each real project slide a shallow cylinder path while the track keeps its drag, snap, and wrap behavior.
      const bend = (26 * Math.PI) / 180, radius = width * .72, camera = Math.max(1050, width * 1.28);
      cards.forEach((card) => {
        const d = width ? CLAMP((card.offsetLeft + card.offsetWidth / 2 - mid) / (width * .57), -1, 1) : 0, a = Math.abs(d), plane = card.querySelector<HTMLElement>(".work-plane");
        if (!plane) return;
        const motion = reduced ? 0 : 1;
        const theta = d * bend, depth = radius * (1 - Math.cos(theta));
        plane.style.transform = `perspective(${camera}px) translateY(${a * 8 * motion}px) translateZ(${depth * motion}px) rotateY(${-theta * 180 / Math.PI * motion}deg) scale(${1 - a * .08 * motion},${1 - a * .05 * motion})`;
        plane.style.setProperty("--arc-opacity", "1"); card.style.zIndex = String(Math.round(10 - a * 5));
      });
      const slideIndex = getSlideIndex(track, cards);
      const activeIndex = projects.length > 1
        ? slideIndex === 0 ? projects.length - 1 : slideIndex === cards.length - 1 ? 0 : slideIndex - 1
        : slideIndex;
      track.closest("#works")?.querySelectorAll<HTMLElement>(".bars i").forEach((bar, i) => bar.classList.toggle("on", i === activeIndex));
    };
    const onScroll = () => {
      renderArc();
      if (projects.length < 2) return;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        if (drag || track.classList.contains("is-coasting")) return;
        normalizeCarousel(track);
        renderArc();
      }, 120);
    };
    const release = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const current = drag; drag = null;
      if (current.moved) {
        suppress = true; window.clearTimeout(suppressTimer); suppressTimer = window.setTimeout(() => { suppress = false; }, 400);
        const cards = Array.from(track.querySelectorAll<HTMLElement>(".work")), projected = track.scrollLeft + CLAMP(current.velocity, -1700, 1700) * .20;
        const target = cards.reduce((best, card, i) => Math.abs(card.offsetLeft - cards[0].offsetLeft - projected) < Math.abs(cards[best].offsetLeft - cards[0].offsetLeft - projected) ? i : best, 0);
        const origin = cards.reduce((best, card, i) => Math.abs(card.offsetLeft - cards[0].offsetLeft - current.start) < Math.abs(cards[best].offsetLeft - cards[0].offsetLeft - current.start) ? i : best, 0);
        const travel = track.scrollLeft - current.start; let destination = target;
        if (destination === origin && Math.abs(travel) > track.clientWidth * .105) destination = CLAMP(origin + Math.sign(travel), 0, cards.length - 1);
        glideRail(destination, CLAMP(current.velocity, -1500, 1500));
      }
      track.classList.remove("is-dragging");
    };
    const down = (event: PointerEvent) => { if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0) || (event.target instanceof Element && event.target.closest(".work-lens-toggle, .photo[data-lens-open]"))) return; if (glideFrameRef.current) cancelAnimationFrame(glideFrameRef.current); glideFrameRef.current = 0; track.classList.remove("is-coasting"); drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: track.scrollLeft, last: event.clientX, time: performance.now(), velocity: 0, moved: false }; };
    const move = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy) * 1.25) { drag.moved = true; track.setPointerCapture(event.pointerId); track.classList.add("is-dragging"); }
      if (!drag.moved) return;
      const now = performance.now(), dt = Math.max(.008, (now - drag.time) / 1000); drag.velocity = drag.velocity * .6 + (drag.last - event.clientX) / dt * .4; drag.last = event.clientX; drag.time = now; track.scrollLeft = drag.start - dx; event.preventDefault();
    };
    const cancel = (event: PointerEvent) => { if (!drag || drag.id !== event.pointerId) return; drag = null; track.classList.remove("is-dragging"); };
    const click = (event: MouseEvent) => { if (suppress) { suppress = false; window.clearTimeout(suppressTimer); event.preventDefault(); event.stopImmediatePropagation(); } };
    const wheel = (event: WheelEvent) => { cancelAnimationFrame(animation); if (window.matchMedia("(pointer:fine) and (hover:hover)").matches && event.shiftKey && !event.ctrlKey && !event.metaKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) { event.preventDefault(); track.scrollLeft += event.deltaY; } };
    const keydown = (event: KeyboardEvent) => { if (event.target !== track || !["ArrowLeft", "ArrowRight"].includes(event.key)) return; event.preventDefault(); scrollCard(event.key === "ArrowRight" ? 1 : -1); };
    const preventNativeDrag = (event: DragEvent) => event.preventDefault();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(renderArc);
    observer?.observe(track); window.addEventListener("resize", renderArc); track.addEventListener("scroll", onScroll, { passive: true }); track.addEventListener("keydown", keydown);
    track.addEventListener("pointerdown", down); track.addEventListener("pointermove", move); track.addEventListener("pointerup", release); track.addEventListener("pointercancel", cancel); window.addEventListener("pointerup", release); track.addEventListener("click", click, true); track.addEventListener("wheel", wheel, { passive: false }); track.addEventListener("dragstart", preventNativeDrag);
    renderArc();
    if (projects.length > 1) {
      const cards = Array.from(track.querySelectorAll<HTMLElement>(".work"));
      const saved = trackPositionRef.current;
      const index = saved?.signature === projectSignature ? CLAMP(saved.index, 1, cards.length - 2) : 1;
      track.scrollLeft = cards[index].offsetLeft - cards[0].offsetLeft;
      renderArc();
    }
    return () => {
      if (projects.length > 1) {
        const cards = Array.from(track.querySelectorAll<HTMLElement>(".work"));
        if (cards.length > 2) {
          const selected = getSlideIndex(track, cards);
          const index = selected === 0 ? projects.length : selected === cards.length - 1 ? 1 : selected;
          trackPositionRef.current = { signature: projectSignature, index };
        }
      }
      observer?.disconnect(); window.removeEventListener("resize", renderArc); track.removeEventListener("scroll", onScroll); track.removeEventListener("keydown", keydown); track.removeEventListener("pointerdown", down); track.removeEventListener("pointermove", move); track.removeEventListener("pointerup", release); track.removeEventListener("pointercancel", cancel); window.removeEventListener("pointerup", release); track.removeEventListener("click", click, true); track.removeEventListener("wheel", wheel); track.removeEventListener("dragstart", preventNativeDrag); window.clearTimeout(settleTimer); window.clearTimeout(suppressTimer); cancelAnimationFrame(animation); cancelAnimationFrame(glideFrameRef.current); glideFrameRef.current = 0; track.classList.remove("is-dragging", "is-coasting");
    };
  }, [active, reduced, projects.length, projectSignature]);

  return (
    <div className="v9-page">
      <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs>
          <filter id="papergrain">
            <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" stitchTiles="stitch" result="noise" />
            <feColorMatrix in="noise" type="saturate" values="0" />
            <feComponentTransfer><feFuncA type="linear" slope=".14" /></feComponentTransfer>
            <feComposite in2="SourceGraphic" operator="in" />
            <feBlend in="SourceGraphic" mode="multiply" />
          </filter>
          <linearGradient id="v9-brush-wood" x1=".2" y1=".1" x2=".85" y2=".9"><stop stopColor="#f4dfba" /><stop offset=".2" stopColor="#c4915d" /><stop offset=".47" stopColor="#e1bc88" /><stop offset=".72" stopColor="#b87e4f" /><stop offset="1" stopColor="#815636" /></linearGradient>
          <linearGradient id="v9-brush-metal" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#777a76" /><stop offset=".18" stopColor="#eeece2" /><stop offset=".42" stopColor="#aaa99f" /><stop offset=".68" stopColor="#f7f5ed" /><stop offset="1" stopColor="#85877f" /></linearGradient>
          <linearGradient id="v9-brush-bristle" x1=".2" y1="0" x2=".8" y2="1"><stop stopColor="#d8c7a9" /><stop offset=".58" stopColor="#a99a80" /><stop offset="1" stopColor="#827c6b" /></linearGradient>
          <linearGradient id="v9-brush-paint" x1="0" y1="0" x2="1" y2=".4"><stop stopColor="#a8b397" /><stop offset=".34" stopColor="#d9b2b6" /><stop offset=".67" stopColor="#b1bed1" /><stop offset="1" stopColor="#e8d29e" /></linearGradient>
          <symbol id="v9-language-brush" viewBox="0 0 64 140">
            <path d="M26 76 25 17Q25 6 32 6T39 17L38 76Z" fill="url(#v9-brush-wood)" stroke="#805f45" strokeWidth="1.3" />
            <path d="M28 19 29 70M34 14 35 70" fill="none" stroke="#fff1d8" strokeOpacity=".48" strokeWidth="1.1" strokeLinecap="round" />
            <circle cx="32" cy="15" r="2.1" fill="#795b44" opacity=".58" />
            <path d="M22 72H42L45 92Q32 96 19 92Z" fill="url(#v9-brush-metal)" stroke="#777a76" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M22 78H42M20 89Q32 92 44 89" fill="none" stroke="#fffdf7" strokeOpacity=".68" strokeWidth="1" />
            <circle cx="32" cy="83" r="1.4" fill="#f8f6ef" stroke="#8f9088" strokeWidth=".6" />
            <path d="M20 92Q19 105 16 119L16 128Q23 134 32 130Q41 134 48 128L48 119Q45 105 44 92Q32 96 20 92Z" fill="url(#v9-brush-bristle)" stroke="#827967" strokeWidth="1.15" strokeLinejoin="round" />
            <path d="M23 96 21 124M28 97 27 128M33 98 33 129M38 97 39 128M42 96 44 124" fill="none" stroke="#f7ead3" strokeOpacity=".72" strokeWidth="1" strokeLinecap="round" />
            <path d="M16 120Q24 123 32 121Q40 124 48 120V128Q41 134 32 130Q23 134 16 128Z" fill="url(#v9-brush-paint)" stroke="#fffdf8" strokeWidth=".65" />
          </symbol>
          <symbol id="clover" viewBox="-100 -100 200 200">
            <g>
              <path fill="#a7b39a" d="M-3-3C-24-10-91-26-87-63C-85-91-48-99-30-80C-4-103 16-72-3-3Z" />
              <path fill="#d8b0b2" d="M3-3C10-24 26-91 63-87C91-85 99-48 80-30C103-4 72 16 3-3Z" />
              <path fill="#e6d09a" d="M3 3C24 10 91 26 87 63C85 91 48 99 30 80C4 103-16 72 3 3Z" />
              <path fill="#b2c1d3" d="M-3 3C-10 24-26 91-63 87C-91 85-99 48-80 30C-103 4-72-16-3 3Z" />
            </g>
          </symbol>
        </defs>
      </svg>
      <header className="nav">
        <div className="wrap nav-inner">
          <div className="nav-brand">
            <a className="nav-logo" href="#index" aria-label="Four Hearts" data-cursor="clover" onClick={(event) => { event.preventDefault(); scrollTo("index"); }}><BrandMark className="nav-mark" /><span className="nav-wordmark"><strong>FOUR<br />HEARTS</strong></span></a>
          </div>
          <nav className="nav-links" aria-label={copy.navigation}>{navItems.map(([id, label]) => <a key={id} href={`#${id}`} className={chapter === id ? "active" : ""} data-cursor="nav" aria-current={chapter === id ? "location" : undefined} onClick={(event) => { event.preventDefault(); scrollTo(id); }}>{label}</a>)}</nav>
          <div className="nav-right"><LanguageSwitch mode="toggle" className={`v9-language${chapter !== "index" ? " is-away" : ""}${languageHintDismissed ? " has-switched" : ""}`} onLanguageChange={switchLanguage} /><button ref={roomEntryRef} className="nav-room" type="button" data-cursor="portal" aria-label={copy.enterRoom} title={copy.enterRoom} disabled={roomTransition} onPointerEnter={onRoomPreload} onFocus={onRoomPreload} onClick={startRoomEntry}><span className="nav-door-art" aria-hidden="true"><span className="nav-door-inner"><i className="nav-door-panel" /><i className="nav-door-light" /></span></span><span className="room-name">{language === "zh" ? "空间" : "Room"} <b>↗︎</b></span></button></div>
        </div>
      </header>
      <section id="index" className="wrap hero">
        <div className="hero-copy">
          <div className="eyebrow">{language === "zh" ? "设计以外，也常常走远一点" : "DESIGN, AND THE PLACES IT LEADS"}</div>
          <h1>Olivia Wong<small>王心蕊</small></h1>
          <p className="intro">
            <span className="roleline">{language === "zh" ? "AI 产品与交互设计" : "AI Product & Interaction Design"}</span>
            {language === "zh" ? (
              <>你好，我是 Olivia。好奇心常把我带去设计以外：一封侨批、一条街，或 AI 怎样参与工作。后来我把这些问题带回设计里，做成 <a className="inline" data-cursor="link" href="#works" onClick={(event) => { event.preventDefault(); scrollTo("works"); }}>作品 ↗︎</a>，也把暂时想不通的部分记进 <a className="inline pink" data-cursor="link" href="#journal" onClick={(event) => { event.preventDefault(); scrollTo("journal"); }}>手记 ↗︎</a>。代码放在 <a className="inline blue" data-cursor="link" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">GitHub ↗︎</a>。</>
            ) : (
              <>Hi, I’m Olivia. Curiosity takes me beyond design—to a qiaopi letter, a city street, or how AI might fit into work. I bring those questions back into design: some become <a className="inline" data-cursor="link" href="#works" onClick={(event) => { event.preventDefault(); scrollTo("works"); }}>projects ↗︎</a>; the parts I haven’t figured out yet go in my <a className="inline pink" data-cursor="link" href="#journal" onClick={(event) => { event.preventDefault(); scrollTo("journal"); }}>notes ↗︎</a>. My code is on <a className="inline blue" data-cursor="link" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">GitHub ↗︎</a>.</>
            )}
          </p>
          <div className="hero-contact" data-cursor="link"><ContactLinks compact /></div>
        </div>
        <CloverLab active={active} featuredEntries={featuredEntries} articles={articles} onNavigate={onNavigate} />
        <span className="hero-index">{language === "zh" ? "纸张 / 像素 / 玩心" : "PAPER / PIXEL / PLAY"}</span>
      </section>
      <section id="works" className="wrap section">
        <span id="selected-works" className="section-anchor" aria-hidden="true" />
        <div className="section-heading reveal"><h2>{language === "zh" ? "精选作品" : "Selected Works"}</h2><span className="line" /><IndexSectionAction kind="works" buttonRef={worksActionRef} label={language === "zh" ? "打开作品目录" : "Open project index"} onClick={() => setSectionDialog("works")} /></div>
        <div id="track" ref={trackRef} className="works-track" data-cursor="drag" role="region" aria-roledescription={language === "zh" ? "轮播" : "carousel"} aria-label={copy.selectedWorks} tabIndex={0}>
          {carouselSlides.map(({ entry, index, key }) => <WorkCard key={key} entry={entry} index={index} isLoopClone={key.startsWith("loop-")} onOpen={(origin) => onProjectOpen(entry, origin)} onImage={setImageEntry} />)}
          {!projects.length && <p className="track-hint">{copy.noPublicCover}</p>}
        </div>
        <div className="track-controls"><span className="track-hint"><i>↔</i><span>{language === "zh" ? "拖动浏览作品" : "Drag to explore projects"}</span><button type="button" className="quick-link" data-cursor="link" onClick={() => onQuickReadOpen("work")}>{language === "zh" ? "快速阅读 ↗︎" : "Quick Read ↗︎"}</button></span><div className="bars" aria-hidden="true">{projects.map((entry, index) => <i key={entry.id} className={index === 0 ? "on" : ""} />)}</div></div>
      </section>
      <span className="wind-mark m1" aria-hidden="true">✳</span>
      <section id="journal" className="wrap section">
        <span className="wind-mark m2" aria-hidden="true">↗︎</span>
        <div className="section-heading reveal"><h2><i>{language === "zh" ? "手记" : "Journal"}</i></h2><span className="line" /><span className="count">{String(journalList.length).padStart(2, "0")}</span><IndexSectionAction kind="journal" buttonRef={journalActionRef} label={language === "zh" ? "打开手记目录" : "Open Journal index"} onClick={() => setSectionDialog("journal")} /></div>
        <div ref={journalRef} className="journal-grid" role="region" aria-roledescription={language === "zh" ? "横向浏览" : "horizontal card scroller"} aria-label={copy.journalTitle} tabIndex={0} data-cursor="drag">
          {journalList.map((article, index) => <JournalNote key={article.id} article={article} index={index} previewed={previewArticle === article.id} onPreview={setPreviewArticle} onOpen={onJournalOpen} />)}
        </div>
      </section>
      <section className="wrap section records">
        <span className="wind-mark m3" aria-hidden="true">{`{ · }`}</span>
        <article id="experience" className="record">
          <div className="section-heading reveal"><h2>{language === "zh" ? "实习" : "Internship"}</h2><span className="line" /><IndexSectionAction kind="experience" label={language === "zh" ? "打开实习档案" : "Open experience archive"} onClick={() => onQuickReadOpen("experience")} /></div>
          <div className="record-content record-rail experience-rail">
            <LanyardRail />
            <ImageAwareBadge buttonRef={setExperienceBadgeRef} onOpen={() => onQuickReadOpen("experience")} />
          </div>
        </article>
        <article id="education" className="record">
          <div className="section-heading reveal"><h2>{language === "zh" ? "教育" : "Education"}</h2><span className="line" /><IndexSectionAction kind="education" label={language === "zh" ? "打开教育档案" : "Open education archive"} onClick={() => onQuickReadOpen("education")} /></div>
          <div className="record-content record-rail folder-rail">
            {educationFolders.map((folder) => (
              <EducationFolder key={folder.id} folder={folder} onOpen={() => onQuickReadOpen("education", folder.id)} />
            ))}
          </div>
        </article>
      </section>
      <Manifesto rootRef={rootRef} active={active} onSkip={() => scrollTo("closing")} />
      <footer id="closing" className="wrap footer">
        <div className="footer-main"><div><div className="eyebrow">{language === "zh" ? "好奇心还会带我去别处。" : "Still following my curiosity."}</div><h2>{language === "zh" ? "下次再见。" : <>See you<br /><i>around.</i></>}</h2><p className="footer-about">{language === "zh" ? "谢谢你看到这里。我还会继续往外看；做过的事和暂时想不通的部分，也会慢慢放回这里。" : "Thanks for reading this far. I’ll keep looking around, and bring back what I make—and what I’m still figuring out."}</p></div><IndexFooterClover label={language === "zh" ? "转一转四叶草" : "Turn the Four Hearts mark"}><BrandMark variant="color" className="footer-clover-art" /></IndexFooterClover></div>
        <div className="footer-bottom"><div className="footer-signature"><span>Olivia Wong</span><span>王心蕊</span></div><div className="footer-links"><a className="footer-contact" href={`mailto:${CONTACT_EMAIL}`} data-cursor="link"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 6.5h17v11h-17zM4 7l8 6 8-6" /></svg><span>{language === "zh" ? "写信给我" : "Write me a note"}</span></a><button className="footer-back-top" type="button" data-cursor="link" aria-label={copy.backToTop} title={copy.backToTop} onClick={() => onNavigate("index")}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5m-6 6 6-6 6 6" /></svg></button></div></div>
      </footer>
      <StickerCanvas rootRef={rootRef} active={active} />
      <SiteCursor rootRef={rootRef} active={active} />
      {imageEntry && <ImageDialog entry={imageEntry} onClose={onImageClose} />}
      <IndexDialog open={sectionDialog === "works"} eyebrow={language === "zh" ? "作品 / 目录" : "WORKS / INDEX"} title={language === "zh" ? "项目目录" : "Project index"} closeLabel={language === "zh" ? "关闭目录" : "Close index"} onClose={() => closeSectionDialog("works")}><div onClickCapture={(event) => { if (!(event.target instanceof Element)) return; const target = event.target.closest<HTMLElement>("[data-project-entry]"); if (target) directoryReturnRef.current = { kind: "works", target }; if (event.target.closest("button, a")) setSectionDialog(null); }}>{allProjects}</div></IndexDialog>
      <IndexDialog open={sectionDialog === "journal"} eyebrow={language === "zh" ? "手记 / 目录" : "JOURNAL / INDEX"} title={language === "zh" ? "手记目录" : "Journal index"} closeLabel={language === "zh" ? "关闭目录" : "Close index"} onClose={() => closeSectionDialog("journal")}>
        <ol className="v9-journal-index">
          {journalList.map((article, index) => <li key={article.id}><button type="button" data-cursor="link" onClick={(event) => { directoryReturnRef.current = { kind: "journal", target: event.currentTarget }; setSectionDialog(null); onJournalOpen(article.id, event.currentTarget); }}><span className="v9-journal-index__number">{String(index + 1).padStart(2, "0")}</span><span className="v9-journal-index__text"><strong>{article.title[language]}</strong><small>{article.summary[language]}</small></span><span className="v9-journal-index__arrow" aria-hidden="true">↗︎</span></button></li>)}
        </ol>
      </IndexDialog>
      {roomTransition && <RoomEntryTransition origin={roomOrigin} label={copy.enterRoom} onStart={onRoomOpen} onFinish={() => setRoomTransition(false)} />}
      {languageWipe && createPortal(
        <div className="v9-language-wipe" data-language={languageWipe} aria-hidden="true" onAnimationEnd={(event) => { if (event.target === event.currentTarget) { if (languageFinishTimerRef.current !== null) window.clearTimeout(languageFinishTimerRef.current); languageFinishTimerRef.current = null; setLanguageWipe(null); } }} onWheel={(event) => event.preventDefault()}>
          <span className="v9-language-wipe__wash" />
          <svg className="v9-language-wipe__brush" viewBox="0 0 64 140" aria-hidden="true" focusable="false"><use href="#v9-language-brush" /></svg>
        </div>,
        document.body,
      )}
    </div>
  );
}
