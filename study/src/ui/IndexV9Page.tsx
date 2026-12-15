import { currentIndexReturn } from "./useIndexReturn";
import { AboutLinks } from "./AboutLinks";
import { JournalShelf } from "./JournalNote";
import { useChapterInk } from "./useChapterInk";
import { BrushStamp, InkLine, InkMark, StudioDoor } from "./IndexInk";
import { tactileFeedback } from "../interaction/tactile";
import { useTactilePreference } from "../interaction/studyStore";
import { BentPrint, WorkReel } from "./WorkReel";
import { DeskPrint } from "./DeskPrint";
import { useReaderState } from "./useReaderState";
import { ResumePages } from "./ResumePages";
import { HEART_PETAL } from "../data/heartPalette";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import type { ArchiveEntry } from "../data/library";
import type { JournalArticle } from "../data/journal";
import type { BioAZProjectId } from "./BioAZProjects";
import { educationFolders, type EducationFolder as EducationFolderData, type EducationFolderId } from "../data/education";
import { PaperFolder } from "./PaperFolder";
import { IndexLanyard } from "./IndexLanyard";
import { projectText, themeText, useLanguage } from "../i18n";
import { CONTACT_EMAIL, GITHUB_USER } from "../data/links";
import type { ThemeZoomOrigin } from "../brand/Heartwheel";
import { ContactLinks } from "./ContactLinks";
import { IndexLanguageSwitch } from "./IndexLanguageSwitch";
import { IndexDialog, IndexFooterClover, IndexSectionAction } from "./IndexV9Interactions";
import { coast, settle, wheelKick, wheelPixels } from "./cloverMotion";
import { mountManifestInk } from "./manifestInk";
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

function SoundSwitch() {
  const { language } = useLanguage();
  const { muted, setMuted } = useTactilePreference();
  const label = language === "zh" ? "音效与触感" : "Sound and touch";
  return <button type="button" className="press-sound" aria-label={label} aria-pressed={!muted}
    title={label + " · " + (muted ? (language === "zh" ? "关" : "Off") : (language === "zh" ? "开" : "On"))}
    onClick={() => { setMuted(!muted); if (muted) tactileFeedback("paper"); }}>
    <svg viewBox="0 0 23 20" width="21" height="19" aria-hidden="true">
      {[6,12,17,9,5].map((height, i) => <path key={i} d={"M"+(3+4*i)+" "+(10-height/2)+"v"+height} />)}
    </svg>
  </button>;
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
// The original transparent sheets are 2120 × 742. Register the drawings by
// their ink, excluding a stray column of blue dots to the right of the door.
const printOffsets: Record<string, number> = { "knock-knock": -86 / 742, "bioaz-agent-workbench": 110 / 742 };
const indexWorkCover = (entry: ArchiveEntry) => INDEX_WORK_CUTOUTS[entry.id] ?? entry.cover;

function WorkCard({ entry, index, onOpen, onImage }: {
  entry: ArchiveEntry;
  index: number;
  onOpen: (origin: ThemeZoomOrigin) => void;
  onImage: (entry: ArchiveEntry) => void;
}) {
  const { language, copy } = useLanguage();
  const title = projectText(entry, language).title;
  const localized = projectText(entry, language);
  const theme = themeText(entry.primaryTheme, language);
  const displayCover = indexWorkCover(entry);
  const registration = printOffsets[entry.id] ?? 0;
  const photoRef = useRef<HTMLButtonElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [lensOpen, setLensOpen] = useState(false);
  const sample = useRef({ x: 50, y: 50 });
  // Older WebViews have ResizeObserver but no CSS container units.
  useLayoutEffect(() => {
    const photo = photoRef.current;
    if (!photo || CSS.supports("width", "1cqw")) return;
    const sizes = new ResizeObserver(([{ contentRect }]) => {
      photo.style.setProperty("--print-width", contentRect.width + "px");
      photo.style.setProperty("--print-height", contentRect.height + "px");
    });
    sizes.observe(photo);
    return () => sizes.disconnect();
  }, []);
  // Store a position in the print's own coordinates so resizing, rotation
  // and the touch offset never change which ink is under the glass.
  const positionLens = (x: number, y: number, raised = false) => {
    const photo = photoRef.current;
    if (!photo) return;
    sample.current = { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
    photo.style.setProperty("--sample-x", String(sample.current.x / 100));
    photo.style.setProperty("--sample-y", String(sample.current.y / 100));
    photo.style.setProperty("--lift", raised ? "54px" : "0px");
  };
  const handleLensKey = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!lensOpen) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      setLensOpen(false);
      toggleRef.current?.focus({ preventScroll: true });
      return;
    }
    if (event.target !== toggleRef.current && event.target !== photoRef.current) return;
    const dx = event.key === "ArrowRight" ? 5 : event.key === "ArrowLeft" ? -5 : 0;
    const dy = event.key === "ArrowDown" ? 8 : event.key === "ArrowUp" ? -8 : 0;
    if (!dx && !dy) return;
    event.preventDefault();
    event.stopPropagation();
    positionLens(sample.current.x + dx, sample.current.y + dy);
  };
  const openProject = (target: HTMLElement) => {
    tactileFeedback("paper");
    target.focus({preventScroll:true});
    const bounds = target.getBoundingClientRect();
    onOpen({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 });
  };
  const moveLens = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!lensOpen) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    positionLens(100 * (event.clientX - bounds.left) / bounds.width, 100 * (event.clientY - bounds.top) / bounds.height, event.pointerType !== "mouse");
  };
  return (
    <article className="work" onKeyDown={handleLensKey} data-v9-work={entry.id} style={{ "--registration": registration } as CSSProperties}>
      <div className="work-plane">
        <button ref={photoRef} className="photo" type="button" data-image={index} data-project-entry={entry.id} data-project-context="selected" data-lens-open={lensOpen || undefined} aria-label={title} onClick={(event) => { if (!lensOpen) openProject(event.currentTarget); }} onPointerDown={(event) => { if (lensOpen && event.pointerType !== "mouse") { event.currentTarget.setPointerCapture(event.pointerId); moveLens(event); } }} onPointerMove={moveLens}>
          {displayCover ? <BentPrint src={displayCover} /> : <span className="photo-fallback"><BrandMark variant="color" /><small>{theme.label}</small></span>}
          <span className="dots" aria-hidden="true" />
          {entry.cover && <span className="lens" aria-hidden="true" style={{
            backgroundImage: (entry.id === "knock-knock" ? "linear-gradient(to right, transparent 68%, #fffefa 68%), " : "") + 'url("' + displayCover + '")',
          }} />}
        </button>
        {lensOpen && <button type="button" className="work-zoom" onClick={() => { setLensOpen(false); onImage(entry); }}>{language === "zh" ? "查看大图" : "Full image"} ↗</button>}
        {entry.cover && <button ref={toggleRef} className="work-lens-toggle" type="button" aria-pressed={lensOpen}
          aria-keyshortcuts={lensOpen ? "ArrowLeft ArrowRight ArrowUp ArrowDown Escape" : undefined}
          aria-label={language === "zh" ? (lensOpen ? "关闭局部放大" : "局部放大封面") : (lensOpen ? "Close detail lens" : "Magnify cover details")}
          onClick={() => {
            if (!lensOpen) positionLens(50, 50);
            setLensOpen(!lensOpen);
          }}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15 15 5 5M7.5 10.5h6" /><path className="lens-plus" d="M10.5 7.5v6" />
          </svg>
        </button>}
        <div className="work-copy">
          <span className="num">{String(index + 1).padStart(2, "0")}</span>
          <h3><button type="button" onClick={(event) => openProject(event.currentTarget)} data-project-entry={entry.id} data-project-context="selected">{title}</button></h3>
          <p>{localized.summary}</p>
          <span className="work-meta">{theme.label} · {entry.year}</span>
          <button className="round" type="button" data-work={index} data-project-entry={entry.id} data-project-context="selected" data-cursor="link" aria-label={`${copy.exploreProject}: ${title}`} onClick={(event) => openProject(event.currentTarget)}><span aria-hidden="true">→</span></button>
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
          <img ref={imageRef} data-art={entry.id} src={indexWorkCover(entry)} alt={title} draggable={false} onLoad={() => applyZoom(zoomRef.current)} style={{ transform: `translate(${zoom.x}px,${zoom.y}px) scale(${zoom.scale})` }} />
        </div>
        <div className="zoom-tools"><button type="button" className="round" data-cursor="link" aria-label={language === "zh" ? "缩小" : "Zoom out"} onClick={() => applyZoom({ ...zoomRef.current, scale: zoomRef.current.scale - .25 })}>−</button><span>{Math.round(zoom.scale * 100)}%</span><button type="button" className="round" data-cursor="link" aria-label={language === "zh" ? "放大" : "Zoom in"} onClick={() => applyZoom({ ...zoomRef.current, scale: zoomRef.current.scale + .25 })}>＋</button><button type="button" data-cursor="link" onClick={() => applyZoom({ scale: 1, x: 0, y: 0 })}>{language === "zh" ? "重置" : "Reset"}</button></div>
      </div>
    </dialog>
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
  explore: RefObject<(() => void) | null>;
  active: boolean;
  featuredEntries: readonly ArchiveEntry[];
  articles: readonly JournalArticle[];
  onNavigate: (id: string) => void;
}

function CloverLab({ explore, active, featuredEntries, articles, onNavigate }: CloverLabProps) {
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
  const stateRef = useRef({ active: 0, pinned: false, hovered: false, spinning: false, angle: 135, spin: 0, target: null as number | null, lastWheel: 0, drag: null as null | { id: number; x: number; y: number; last: number; lastY: number; lastTime: number; moved: boolean } });
  const firstEntry = featuredEntries.find(entry => entry.id === "qiaopi") ?? featuredEntries[0];
  const firstProject = firstEntry ? projectText(firstEntry, language) : null;
  const firstArticle = articles.find((article) => article.status === "published") ?? articles[0];
  const firstArticleImage = firstArticle?.blocks?.find((block) => block.type === "image");
  const modules: CloverModule[] = [
    { title: firstProject?.title ?? moduleLabels[0], description: language === "zh" ? "一封信，连同信里的家用，从南洋寄回潮汕。" : "A letter travels home to Chaoshan with money for the family.", tags: firstProject?.tags ?? [], image: firstEntry?.cover },
    { title: firstArticle?.title[language] ?? moduleLabels[1], description: language === "zh" ? "AI 替我读完了论文。我读完了它的回答。" : "The AI read the paper. I read its answer.", tags: firstArticle?.topics[language] ?? [], image: firstArticleImage?.type === "image" ? firstArticleImage.src : undefined },
    { title: "BioAZ", description: language === "zh" ? "研究还没开始，先得把报价单上的每一行讲明白。" : "Before a study begins, someone has to explain each line of the quote.", tags: language === "zh" ? ["AI 产品", "Agent 工作流"] : ["AI product", "Agent workflow"], image: "/visuals/quick-read/experience/bioaz-workflow.png" },
    { title: language === "zh" ? "同济大学" : "Tongji University", description: language === "zh" ? "画大学路的地图，也画真如寺屋顶底下的另一座屋顶。" : "I mapped Daxue Road and studied the roof inside a roof at Zhenru Temple.", tags: language === "zh" ? ["同济大学", "大学路", "真如寺"] : ["Tongji", "Daxue Road", "Zhenru"], image: "/visuals/quick-read/education/ai-data-design.png" },
  ];
  const module = modules[activeLeaf];
  const closestLeaf = (angle = stateRef.current.angle) => {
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
    const windDots = Array.from({ length: fine ? 270 : 100 }, () => ({ u: rand(), v: (rand() * 2 - 1) * Math.pow(rand(), .30), size: .45 + rand() * 1.55, phase: rand() * Math.PI * 2, alpha: .12 + rand() * .63 }));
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
    const focusLeaf = (index: number, fix = false, speed = 0) => {
      const s = stateRef.current;
      paint(index);
      const targetAngle = -angles[index];
      s.target = s.angle + (((targetAngle - s.angle + 180) % 360 + 360) % 360 - 180);
      s.spin = speed; s.spinning = !reduced; s.pinned = fix;
      if (reduced) { s.angle = s.target; s.target = null; s.spinning = false; }
      state();
    };
    explore.current = () => {
      stage.focus({ preventScroll: true });
      // Continue past the just-seen work and open the journal leaf on arrival.
      focusLeaf(1, true);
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
      if (s.drag?.moved || ((event as MouseEvent).detail > 0 && performance.now() < suppressLeafClickUntil)) return;
      tactileFeedback("tick");
      if (s.pinned && s.active === index) { s.pinned = false; state(); }
      else focusLeaf(index, true);
    };
    const onWheel = (event: WheelEvent) => {
      const s = stateRef.current;
      if (event.ctrlKey || event.metaKey || event.defaultPrevented || s.drag) return;
      const delta = wheelPixels(event);
      if (!delta) return;
      // A trackpad can keep targeting the stage after the pointer has left.
      const box = stage.getBoundingClientRect();
      const dx = event.clientX - box.left - box.width / 2;
      const dy = event.clientY - box.top - box.height / 2;
      if (Math.hypot(dx, dy) > box.width / 2) return;
      event.preventDefault();
      const now = performance.now();
      if (reduced) {
        if (s.lastWheel && now - s.lastWheel < 140) return;
        s.lastWheel = now;
        s.hovered = true;
        focusLeaf((s.active + (delta > 0 ? 1 : 3)) % 4);
        return;
      }
      // Take over at the visible angle, including the hover spring's deflection.
      s.angle += give;
      rest = give = velocity = 0;
      s.spin = wheelKick(s.target === null ? s.spin : 0, delta);
      s.lastWheel = now;
      s.target = null;
      if (!s.spinning || s.pinned || !s.hovered) {
        s.pinned = false; s.hovered = true; s.spinning = true;
        state();
      } else schedule();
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
    // The printed wheel yields under the pointer. Keep this spring separate
    // from the selected angle so a leaf can't chase a stationary cursor.
    let give = 0, velocity = 0, rest = 0;
    const lean = (event: PointerEvent) => {
      const s = stateRef.current;
      if (event.pointerType !== "mouse" || reduced || s.drag || s.pinned || s.spinning) return;
      const box = stage.getBoundingClientRect();
      const u = (event.clientX - box.left) / box.width;
      const v = (event.clientY - box.top) / box.height;
      rest = 17 + (u - v) * 13;
      schedule();
    };
    const onStageEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (hoverTimerId !== null) clearTimeout(hoverTimerId);
      stateRef.current.hovered = true;
      lean(event);
      state();
    };
    const onStageLeave = () => {
      rest = 0;
      if (stateRef.current.drag && !stateRef.current.drag.moved) stateRef.current.drag = null;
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
    const onPointerDown = (event: PointerEvent) => { if (event.isPrimary && event.button === 0) { suppressLeafClickUntil = 0; stateRef.current.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, last: event.clientX, lastY: event.clientY, lastTime: performance.now(), moved: false }; } };
    const onPointerMove = (event: PointerEvent) => {
      const s = stateRef.current, drag = s.drag;
      if (!drag) { lean(event); return; }
      if (drag.id !== event.pointerId || (event.pointerType === "mouse" && !event.buttons)) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && (event.pointerType === "mouse" ? Math.hypot(dx, dy) > 7 : Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4)) { drag.moved = true; stage.setPointerCapture(event.pointerId); s.pinned = false; s.hovered = true; s.target = null; s.spinning = true; }
      if (drag.moved) {
        const now = performance.now(), elapsed = Math.max(8, now - drag.lastTime), delta = event.clientX - drag.last;
        if (!reduced) {
          let degrees = delta * .85;
          if (event.pointerType === "mouse") {
            const rect = stage.getBoundingClientRect();
            const x = drag.last - rect.left - rect.width / 2, y = drag.lastY - rect.top - rect.height / 2;
            const vy = event.clientY - drag.lastY;
            if (Math.hypot(x,y) > rect.width * .12) {
              degrees = Math.atan2(x * vy - y * delta, x * (x + delta) + y * (y + vy)) * 180 / Math.PI;
            }
          }
          s.angle += degrees;
          s.spin = CLAMP(s.spin * .45 + degrees / elapsed * 550, -650, 650);
          paint(closestLeaf());
        }
        drag.last = event.clientX; drag.lastY = event.clientY; drag.lastTime = now; state();
      }
    };
    const onPointerUp = (event: PointerEvent) => {
      const s = stateRef.current, drag = s.drag;
      if (!drag || drag.id !== event.pointerId) return;
      if (drag.moved) { tactileFeedback("tick"); if (performance.now() - drag.lastTime > 85) s.spin = 0; if (reduced) focusLeaf((s.active + (event.clientX - drag.x > 0 ? 1 : 3)) % 4); s.lastWheel = performance.now(); suppressLeafClickUntil = performance.now() + 400; }
      s.drag = null;
    };
    const onPointerCancel = (event: PointerEvent) => {
      const s = stateRef.current;
      if (!s.drag || s.drag.id !== event.pointerId) return;
      const moved = s.drag.moved;
      s.drag = null; s.hovered = false;
      if (moved) focusLeaf(closestLeaf()); else state();
    };
    let paintedAngle = Number.NaN;
    const labels = rotor.querySelectorAll<SVGTextElement>(".petal-text");
    const updateLab = (dt: number, now: number) => {
      const s = stateRef.current;
      if (s.target !== null && !reduced) {
        const next = settle(s.angle, s.spin, s.target, dt);
        s.angle = next.angle;
        s.spin = next.spin;
        if (Math.abs(s.target - s.angle) < .2 && Math.abs(s.spin) < 2) {
          s.angle = s.target; s.target = null; s.spin = 0; s.spinning = false; state();
        }
      } else if (!reduced && s.spinning && !s.drag?.moved) {
        const next = coast(s.angle, s.spin, dt);
        s.angle = next.angle;
        s.spin = next.spin;
        if (Math.abs(s.spin) < 70 && now - s.lastWheel > 100) focusLeaf(closestLeaf(next.stop), s.pinned, s.spin);
        else if (!s.pinned && closestLeaf() !== s.active) paint(closestLeaf());
      }
      if (s.spinning || s.drag || s.pinned) rest = 0;
      if (!reduced && (give !== rest || velocity)) {
        velocity += ((rest - give) * 185 - velocity * 19) * dt;
        give += velocity * dt;
        if (Math.abs(give - rest) < .03 && Math.abs(velocity) < .25) {
          give = rest;
          velocity = 0;
        } else schedule();
      }
      if (paintedAngle === s.angle + give) return;
      paintedAngle = s.angle + give;
      rotor.setAttribute("transform", `rotate(${paintedAngle})`);
      labels.forEach((text) => text.setAttribute("transform", `rotate(${-paintedAngle} ${text.getAttribute("x")} ${text.getAttribute("y")})`));
    };
    let settlingUntil = 0;
    let lastLeaf = -1;
    let windTime = 0, windOffset = 0;
    const drawWind = (dt: number, now: number) => {
      if (!width || !height || reduced || !preview) return;
      const s = stateRef.current;
      if (lastLeaf !== s.active || s.spinning || !lightReady) settlingUntil = now + 680;
      lastLeaf = s.active;
      windTime += dt;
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
      const force = Math.min(1, Math.abs(s.spin) / 500), seconds = windTime;
      windOffset = (windOffset + dt * (.025 + force * .14)) % 1;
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
        const u = (dot.u + windOffset) % 1;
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
      const windMoving = s.pinned
        ? now < settlingUntil || Math.abs(lightStrength - .58) > .005
        : s.hovered || lightStrength > .005;
      if (!reduced && (s.spinning || windMoving)) schedule();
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
    if (reduced && stateRef.current.spinning) focusLeaf(stateRef.current.active, stateRef.current.pinned);
    else { paint(stateRef.current.active); state(); }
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
      explore.current = null;
      leaves.forEach((leaf) => { leaf.removeEventListener("pointerenter", onLeafEnter); leaf.removeEventListener("click", onLeafClick); });
      stage.removeEventListener("wheel", onWheel); stage.removeEventListener("keydown", onKey);
      stage.removeEventListener("pointerenter", onStageEnter); stage.removeEventListener("pointerleave", onStageLeave);
      stage.removeEventListener("pointerdown", onPointerDown); stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", onPointerUp); stage.removeEventListener("pointercancel", onPointerCancel);
      preview?.removeEventListener("pointerenter", onPreviewEnter); preview?.removeEventListener("pointerleave", onPreviewLeave);
      resizeObserver?.disconnect(); visibilityObserver?.disconnect(); if (hoverTimerId !== null) clearTimeout(hoverTimerId); cancelAnimationFrame(frame);
      context.clearRect(-windBleed, 0, width + windBleed * 2, height); lab.classList.remove("is-preview", "is-pinned");
    };
  }, [active, reduced, modules.length, explore]);

  const paths = PATHS;
  return (
    <div id="lab" ref={labRef} className={`hero-visual${hovered || spinning || pinned ? " is-preview" : ""}${pinned ? " is-pinned" : ""}`} data-scheme="AB">
      <canvas ref={windRef} id="wind-light" aria-hidden="true" />
      <div className="clover-touch-hint" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M15 4 5 14m0-7v7h7" /></svg>{language === "zh" ? "转一转，选一片" : "spin & pick"}</div>
      <div ref={stageRef} className="clover-stage" tabIndex={0} role="group" aria-label={language === "zh" ? "四叶草，滚轮或方向键旋转，回车固定或取消固定，Esc 取消固定" : "Four Hearts. Scroll or use arrow keys to turn. Enter pins or unpins, Escape unpins"} data-cursor="clover">
        <span className="clover-light" aria-hidden="true" />
        <span className="beam" aria-hidden="true" />
        <svg className="hero-clover clover-svg" viewBox="-110 -110 220 220" role="img" aria-label="Four Hearts">
          <defs>
            {PETAL.map((color, index) => <linearGradient key={index} id={`leaf${index}`} x1="0" x2="1" y1="0" y2="1"><stop stopColor={color} /><stop offset=".55" stopColor={color} stopOpacity=".88" /><stop offset="1" stopColor="#fff4ca" stopOpacity=".78" /></linearGradient>)}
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

        <h2 id="pname">{moduleLabels[activeLeaf]}</h2><p id="pdesc">{module.description}</p>
        <svg key={activeLeaf} className="doodle" viewBox="0 0 72 44" aria-hidden="true"><path fill="none" stroke={PETAL[activeLeaf]} pathLength="1" d={DOODLES[activeLeaf]} /></svg>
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
  { name: "hearts", selector: "#about", x: .105, zone: "heroBottom", size: 122, rotation: -14, dir: -1, order: 0 },
  { name: "whatif", selector: "#about", x: .375, zone: "heroBottom", size: 96, rotation: 7, dir: -1, order: 1 },
  { name: "eyes", selector: "#about", x: .93, zone: "heroTop", size: 100, rotation: -9, dir: 1, order: 2 },
  { name: "bubble", selector: "#about", x: .90, zone: "heroBottom", size: 77, rotation: 11, dir: 1, order: 3 },
  { name: "hand", selector: "#works", x: .69, zone: "heading", size: 102, rotation: -10, dir: 1, order: 0 },
  { name: "lens", selector: "#works", x: .14, zone: "bottom", size: 83, rotation: 13, dir: -1, order: 1 },
  { name: "cat", selector: "#journal", x: .90, zone: "heading", size: 126, rotation: 7, dir: 1, order: 0 },
  { name: "ear", selector: "#journal", x: .12, zone: "bottom", size: 75, rotation: -13, dir: -1, order: 1 },
  { name: "record", selector: "#experience", x: .84, zone: "heading", size: 108, rotation: 13, dir: 1, order: 0 },
  { name: "jobs", selector: "#experience", x: .11, zone: "bottom", size: 98, rotation: -9, dir: -1, order: 1 },
  { name: "door", selector: "#education", x: .90, zone: "heading", size: 96, rotation: 9, dir: 1, order: 0 },
  { name: "bloom", selector: "#manifesto", x: .16, zone: "cine", size: 158, rotation: -12, dir: -1, order: 0 },
  { name: "impossible", selector: "#manifesto", x: .85, zone: "cine", size: 120, rotation: 14, dir: 1, order: 1 },
  { name: "pixelheart", selector: "#manifesto", x: .88, zone: "cineLow", size: 88, rotation: -12, dir: 1, order: 2 },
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
  const [slots, setSlots] = useState<StickerSpec[]>([]);
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx || !active) return;
    const nav = root.querySelector<HTMLElement>(".nav");
    let sw = 0, sh = 0, dpr = 1, px = -100, py = -100, lastFrameTime = performance.now(), lastScrollAt = -1e5, frame = 0, disposed = false;
    const schedule = () => { if (!disposed && !frame) frame = requestAnimationFrame(draw); };
    let needsClear = true;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    type Prepared = StickerSpec & { anchor: HTMLElement; image: HTMLImageElement; backImage: HTMLImageElement; front?: HTMLCanvasElement; back?: HTMLCanvasElement; edge?: HTMLCanvasElement; frontShades?: HTMLCanvasElement[]; backShades?: HTMLCanvasElement[]; scratch?: HTMLCanvasElement; textureWidth: number; angle: number; tw: number; th: number; hover: number; side: number; peel: number; settled: null | { at: number; target: 0 | 1 }; ready: boolean };
    const makeCanvas = () => document.createElement("canvas");
    const stickerObjects: Prepared[] = [];
    // The opening screen needs only the printed face and its paper edge. Bake
    // each amount of shading once, the first time a fold actually exposes it.
    const tint = (source: HTMLCanvasElement, fill: string) => {
      const target = makeCanvas();
      target.width = source.width;
      target.height = source.height;
      const pen = target.getContext("2d")!;
      pen.drawImage(source, 0, 0);
      pen.globalCompositeOperation = "source-atop";
      pen.fillStyle = fill;
      pen.fillRect(0, 0, target.width, target.height);
      return target;
    };
    // Size the print and the peel textures from the same continuous scale.
    const printWidth = (spec: StickerSpec) => {
      const scale = CLAMP(.54 + sw / 1550, .76, 1.19);
      if (spec.zone === "cine" || spec.zone === "cineLow") return spec.size * scale * .82;
      if (spec.name === "hand") return Math.min(128, sw * .21, spec.size * scale * 1.08);
      return spec.size * scale;
    };
    const prepare = (object: Prepared) => {
      const image = object.image, back = object.backImage;
      if (!image.complete || !image.naturalWidth || (!reducedMotion.matches && (!back.complete || !back.naturalWidth)) || object.ready) return;
      // Allocate the set of peel textures at the largest useful displayed size.
      const printed = printWidth(object);
      const w = Math.min(image.naturalWidth, Math.ceil(printed * Math.max(1.45, dpr)));
      const h = Math.round(w * image.naturalHeight / image.naturalWidth), angle = object.dir * .39, ca = Math.cos(angle), sa = Math.sin(angle);
      const tw = Math.ceil(w * ca + h * Math.abs(sa)) + 4, th = Math.ceil(h * ca + w * Math.abs(sa)) + 4;
      object.textureWidth = w; object.angle = angle; object.tw = tw; object.th = th;
      const orient = (source: HTMLImageElement) => { const target = makeCanvas(); target.width = tw; target.height = th; const c = target.getContext("2d")!; c.translate(tw / 2, th / 2); c.rotate(angle); c.drawImage(source, -w / 2, -h / 2, w, h); return target; };
      object.front = orient(image); object.edge = tint(object.front, "rgba(133,119,95,.70)");
      if (!reducedMotion.matches) {
        object.back = orient(back);
        object.frontShades = [object.front];
        object.backShades = [object.back];
        object.scratch = makeCanvas();
      }
      object.ready = true;
    };
    for (const spec of STICKER_SPECS) {
      const anchor = root.querySelector<HTMLElement>(spec.selector);
      if (!anchor) continue;
      const image = new Image(), backImage = new Image();
      const object: Prepared = { ...spec, anchor, image, backImage, textureWidth: 0, angle: 0, tw: 0, th: 0, hover: 0, side: spec.dir, peel: 0, settled: null, ready: false };
      // A cached image can be complete before load fires. Never overwrite
      // the baked width with its natural width after the first paint.
      image.onload = schedule;
      backImage.onload = schedule;
      image.src = `/visuals/four-hearts-v9/${spec.name}.png`;
      backImage.src = `/visuals/four-hearts-v9/${spec.name}-back.png`;
      stickerObjects.push(object);
    }
    const resize = () => {
      const nextWidth = window.innerWidth, nextHeight = window.innerHeight, nextDpr = CLAMP(window.devicePixelRatio || 1, 1, 2);
      if (sw === nextWidth && sh === nextHeight && dpr === nextDpr && canvas.width) return;
      if (nextWidth !== sw || nextDpr !== dpr) for (const sticker of stickerObjects) sticker.ready = false;
      needsClear = true;
      sw = nextWidth; sh = nextHeight; dpr = nextDpr;
      canvas.width = Math.round(sw * dpr); canvas.height = Math.round(sh * dpr); canvas.style.width = `${sw}px`; canvas.style.height = `${sh}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const onResize = () => { resize(); schedule(); };
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    resizeObserver?.observe(root);
    const page = root.querySelector<HTMLElement>(".v9-page");
    if (page) resizeObserver?.observe(page);
    const hitAreas: { x: number; y: number; halfW: number; halfH: number }[] = [];
    const hitsSticker = () => hitAreas.some(area =>
      Math.abs(px - area.x) < area.halfW && Math.abs(py - area.y) < area.halfH);
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      const leaving = hitsSticker();
      px = event.clientX; py = event.clientY;
      if (leaving || hitsSticker()) schedule();
    };
    const pointerLeave = () => {
      if (hitsSticker()) schedule();
      px = py = -100;
    };
    const anchorRects = new Map<HTMLElement, {
      rect: DOMRect; headingRect?: DOMRect; action?: DOMRect; pager?: DOMRect;
    }>();
    const stickerAnchor = (object: Prepared) => {
      let cached = anchorRects.get(object.anchor);
      if (!cached) {
        const heading = object.anchor.querySelector<HTMLElement>(".section-heading");
        cached = {
          rect: object.anchor.getBoundingClientRect(), headingRect: heading?.getBoundingClientRect(),
          action: heading?.querySelector(".v9-section-action")?.getBoundingClientRect(),
          pager: object.anchor.querySelector(".reel-handle")?.getBoundingClientRect(),
        };
        anchorRects.set(object.anchor, cached);
      }
      const { rect, headingRect, action, pager } = cached;
      let width = printWidth(object);
      const aspect = object.image.naturalWidth ? object.image.naturalHeight / object.image.naturalWidth : 1;
      let x = rect.left + rect.width * object.x, y: number;
      if (object.zone === "heroBottom") {
        // The clover stacks under the paragraph on narrow screens.
        const row = sw < 850;
        const inset = row ? (object.name === "bubble" ? 97 : 46) : object.name === "bubble" ? 110 : object.name === "hearts" ? 90 : 65;
        y = rect.bottom - inset;
        if (row) {
          x = rect.left + rect.width * (object.name === "hearts" ? .16 : object.name === "whatif" ? .49 : .84);
          width = Math.min(width, rect.width * .27, 103 / aspect);
        }
      } else if (object.zone === "heroTop") {
        if (sw < 600) return null;
        y = rect.top + (sw < 850 ? 104 : 75);
        if (sw < 850) width = Math.min(width, (rect.width - 460) * .78);
      } else if (object.zone === "heading") {
        y = (headingRect?.top ?? rect.top + 45) + (headingRect?.height ?? 45) * .5;
        // Measure the translated heading and controls, including when the reel
        // changes to dots. A narrow title row must never lose its hit targets.
        const left = (action?.right ?? rect.left) + 9;
        const right = (pager?.width ? pager.left : rect.right) - 6;
        width = Math.min(width, (right - left) / 1.12);
        if (width < 46) return null;
        x = CLAMP(x, left + width * .56, right - width * .56);
        if (object.name === "cat") y -= width * aspect * .53 + 32;
      } else if (object.zone === "bottom") {
        if (sw < 600) return null;
        // On mobile the two index links are flush left.
        if (object.name === "lens" && !pager?.width) x = rect.right - width * .72;
        y = rect.bottom - 38;
      } else {
        if (sw < 850) return null;
        y = rect.top + rect.height * ({ bloom: .12, impossible: .47, pixelheart: .73 }[object.name] ?? .6);
        x = rect.left + rect.width * (object.name === "bloom" ? .55 : .93);
      }
      const height = width * aspect;
      x = CLAMP(x, width * .55 + 7, sw - width * .55 - 7);
      return { x, y, width, height };
    };
    const drawBent = (object: Prepared, x: number, y: number, width: number, rotation: number, curl: number, side: number, alpha: number, flight: number) => {
      if (!object.front || !object.edge) return;
      const c = ctx, scale = width / object.textureWidth, tw = object.tw * scale, th = object.th * scale;
      needsClear = true;
      c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rotation * Math.PI / 180);
      // Scale the final composite, keeping the peel texture at a stable resolution.
      const travelScale = LERP(1, 32 / width, flight);
      c.scale(travelScale, travelScale);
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
        const palette = back ? object.backShades : object.frontShades;
        const texture = palette[shade] ??= tint(palette[0], back
          ? `rgba(93,81,61,${shade * .027})`
          : `rgba(70,60,42,${shade * .019})`);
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
      // Clear the complete backing store after a resize or a painted frame.
      // Once the last sticker leaves, empty frames need no bitmap updates.
      if (needsClear) {
        ctx.clearRect(0, 0, sw, sh);
        needsClear = false;
      }
      anchorRects.clear();
      hitAreas.length = 0;
      const rootBounds = root.getBoundingClientRect();
      const navBottom = nav?.getBoundingClientRect().bottom ?? 0;
      const rootScroll = root.scrollTop;
      const rootHeight = root.clientHeight || sh;
      const collectedNow: CollectedSticker[] = [];
      const visibleSlots: StickerSpec[] = []; let collectionChanged = false;
      const hasOpenDialog = Boolean(document.querySelector('dialog[open], .v9-detail-layer .quick-read-page[role="dialog"]'));
      const pocketBounds = pocketToggleRef.current?.querySelector(".v9-sticker-pocket__mark")?.getBoundingClientRect();
      const pocketX = pocketBounds ? pocketBounds.left + pocketBounds.width / 2 : sw / 2;
      const pocketY = pocketBounds ? pocketBounds.top + pocketBounds.height / 2 : sh - 35;
      if (!hasOpenDialog) for (const object of stickerObjects) {
        const anchor = stickerAnchor(object); if (!anchor) continue;
        visibleSlots.push(object);
        const { x, y, width, height } = anchor;
        const anchorScrollY = y - rootBounds.top + rootScroll;
        const scrollLine = rootScroll + rootHeight * .44;
        const sequenceOffset = object.order * Math.max(24, Math.min(58, rootHeight * .07));
        const peelProgress = SAT((scrollLine - anchorScrollY - sequenceOffset) / (rootHeight * .32));
        // The top sticker must be completely restored at scrollTop 0, even on short viewports.
        const heroTopProgress = SAT((rootScroll - Math.max(0, anchorScrollY - rootHeight * .18)) / (rootHeight * .32));
        const scrollProgress = object.zone === "heroTop" ? heroTopProgress : peelProgress;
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
          const returnScrollTop = object.zone === "heroTop" ? anchorScrollY - rootHeight * .35 : anchorScrollY + sequenceOffset - rootHeight * .61;
          collectedNow.push({ spec: object, sectionId, returnScrollTop });
        }
        const offscreen = y < -height * 2 || y > sh + height * 2;
        if (!object.ready && !offscreen) prepare(object);
        if (!object.ready || offscreen) continue;
        const t = reducedMotion.matches ? (targetProgress >= .995 ? 1 : 0) : object.peel;
        if (t < .34) hitAreas.push({ x, y, halfW: width * .54, halfH: height * .55 });
        const localX = px - x, localY = py - y;
        const near = !reducedMotion.matches && time - lastScrollAt > 180 && t < .34 && Math.abs(localX) < width * .54 && Math.abs(localY) < height * .55;
        const hoverGoal = near ? .21 + .19 * (1 - Math.min(1, Math.abs(localY + height * .45) / height)) : 0;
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
        if (availableCountRef.current !== visibleSlots.length) { availableCountRef.current = visibleSlots.length; setSlots(visibleSlots.map(({name}) => STICKER_SPECS.find(spec => spec.name === name)!)); }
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
    {createPortal(<StickerPocket rootRef={rootRef} collected={collected} slots={slots} toggleRef={pocketToggleRef} reduced={reduced} />, document.body)}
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

  const limits = useCallback((button: HTMLButtonElement, current: StickerOffset) => {
    const area = boundsRef.current?.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    if (!area) return { minX: current.x, maxX: current.x, minY: current.y, maxY: current.y };
    return { minX: current.x + area.left - box.left, maxX: current.x + area.right - box.right,
      minY: current.y + area.top - box.top, maxY: current.y + area.bottom - box.bottom };
  }, [boundsRef]);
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
  }, [boundsRef, limits]);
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
      if (event.type === "pointerup") tactileFeedback("paper");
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
    title={language === "zh" ? "拖动贴纸，点一下回到对应章节" : "Drag to arrange, click to revisit the section"}
    style={{ "--sticker-x": `${offset.x}px`, "--sticker-y": `${offset.y}px`, "--sticker-turn": `${rotations[index % rotations.length]}deg`, "--sticker-scale": index % 4 === 1 ? .9 : 1 } as CSSProperties}
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPointer} onPointerCancel={endPointer} onKeyDown={onKeyDown}
    onClick={(event) => { if (suppressClick.current) { suppressClick.current = false; event.preventDefault(); return; } onVisit(); }}>
    <img src={`/visuals/four-hearts-v9/${item.spec.name}.png`} alt="" loading="lazy" decoding="async" draggable={false} />
  </button>;
}

function StickerPocket({ rootRef, collected, slots, toggleRef, reduced }: {
  rootRef: RootRef;
  collected: CollectedSticker[];
  slots: StickerSpec[];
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
  const [raised, setRaised] = useState(false);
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
    const footer = root?.querySelector(".footer-back-top");
    if (!root || !toggle || !footer) return;
    // The control never changes sides under a finger. Only lift it clear of
    // the footer's return button, with no per-scroll full document queries.
    const observer = new IntersectionObserver(([entry]) => {
      if (!wallOpen && !focused) setRaised(entry.isIntersecting);
    }, { root, rootMargin: "0px 0px 26px" });
    observer.observe(footer);
    return () => observer.disconnect();
  }, [rootRef, toggleRef, wallOpen, focused]);
  useEffect(() => {
    if (collected.length > previousCount.current) setArrival((value) => value + 1);
    previousCount.current = collected.length;
  }, [collected.length]);
  const total = slots.length;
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
    about: { zh: "关于我", en: "About" },
    works: { zh: "作品", en: "Works" },
    journal: { zh: "手记", en: "Journal" },
    experience: { zh: "实习", en: "Experience" },
    education: { zh: "教育", en: "Education" },
    manifesto: { zh: "合照以后", en: "After the group photo" },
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
      if (!wallOpen) return;
      if (event.key === "Tab") {
        const actions = Array.from(pocketRef.current?.querySelectorAll("button") ?? []);
        if (!actions.length) return;
        event.preventDefault();
        const index = actions.indexOf(document.activeElement as HTMLButtonElement);
        actions[(index + (event.shiftKey ? -1 : 1) + actions.length) % actions.length].focus({preventScroll:true});
        return;
      }
      if (event.key !== "Escape") return;
      event.preventDefault();
      setWallOpen(false); setHovered(false);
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
    tactileFeedback("paper");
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
      data-position="right"
      data-raised={raised || undefined}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => setFocused(event.target instanceof Element && event.target.matches(":focus-visible"))}
      onBlurCapture={(event) => { if (!event.relatedTarget || !pocketRef.current?.contains(event.relatedTarget as Node)) setFocused(false); }}
    >
      <section className="v9-sticker-pocket__tray" id="v9-sticker-pocket-tray" aria-label={language === "zh" ? "已收集的贴纸" : "Collected stickers"} hidden={!wallOpen}>
        <div className="v9-sticker-pocket__heading">
          <span className="v9-sticker-pocket__heading-copy"><strong>{language === "zh" ? "收好的贴纸" : "Collected stickers"}</strong><small id="sticker-wall-instructions">{language === "zh" ? "拖一拖摆好，点一下回到那一页" : "Drag to arrange · tap to return"}</small><span id="sticker-wall-keyboard" className="sr-only">{language === "zh" ? "使用方向键移动贴纸，按回车回到原处，按 Escape 关闭。" : "Use arrow keys to move a sticker, Enter to return, and Escape to close."}</span></span>
          <button className="v9-sticker-pocket__close" type="button" aria-label={language === "zh" ? "关闭贴纸墙" : "Close sticker wall"} onClick={() => { setWallOpen(false); toggleRef.current?.focus({ preventScroll: true }); }}>×</button>
        </div>
        <div className="v9-sticker-pocket__items" ref={wallItemsRef}>
          {slots.map((spec, index) => {
            const item = collected.find(entry => entry.spec.name === spec.name);
            if (!item) return <img key={spec.name} className="unprinted" src={"/visuals/four-hearts-v9/" + spec.name + ".png"} alt="" draggable={false} />;

            const section = labels[item.sectionId] ?? { zh: "页面", en: "page" };
            const name = stickerNames[item.spec.name] ?? { zh: "贴纸", en: "Sticker" };
            const label = language === "zh" ? `${name.zh}，回到${section.zh}` : `${name.en}, return to ${section.en}`;
            return <StickerWallItem key={item.spec.name} item={item} index={index} label={label} language={language} boundsRef={wallItemsRef} onVisit={() => returnToSticker(item)} onLift={() => setTopSticker(item.spec.name)} onTop={topSticker === item.spec.name} />;
          })}
        </div>
        {!collected.length && <p className="v9-sticker-pocket__empty">{language === "zh" ? "往下逛，路上的贴纸会收在这里。" : "Keep scrolling and the stickers will find their way in."}</p>}
      </section>
      <button ref={toggleRef} className="v9-sticker-pocket__toggle" type="button" aria-expanded={wallOpen} aria-controls="v9-sticker-pocket-tray" aria-label={language === "zh" ? `${wallOpen ? "关闭" : "打开"}贴纸墙，已收集 ${collected.length} / ${total}` : `${wallOpen ? "Close" : "Open"} sticker wall, ${collected.length} of ${total} collected`} title={language === "zh" ? "贴纸墙" : "Sticker wall"} onClick={() => { tactileFeedback(wallOpen ? "tick" : "paper"); setWallOpen(value => !value); }}>
        <span className="v9-sticker-pocket__mark" aria-hidden="true"><svg key={arrival} className={arrival ? "v9-sticker-pocket__arrival" : undefined} viewBox="-100 -100 200 200"><use href="#clover" x="-100" y="-100" width="200" height="200" /></svg></span>
        <span className="v9-sticker-pocket__label">{language === "zh" ? "贴纸" : "Stickers"}</span>
        <span className="v9-sticker-pocket__count" aria-hidden="true">{collected.length} / {total}</span>
      </button>
    </div>
  );
}

const SHOTS = [
  {
    label: { en: "01 / Before class", zh: "01 / 课前" }, kicker: { en: "Before class / 01", zh: "课前 / 01" },
    title: { en: "A question\nfor Pieter", zh: "有个问题\n想问他" },
    copy: {
      en: "I was helping out in a user research class. Before Pieter Desmet came to speak, I read his thesis on design and emotion.",
      zh: "我在袁晓芳老师的用户研究课上旁听，也做助教。Pieter Desmet 来讲座前，我先读了他的博士论文。",
    },
  },
  {
    label: { en: "02 / On the screen", zh: "02 / 投影" }, kicker: { en: "On the screen / 02", zh: "投影 / 02" },
    title: { en: "A dishwasher\ntablet", zh: "一块洗碗片" },
    copy: {
      en: "On the screen, a box of dishwasher tablets and a chart of over thirty emotions. Who knew so much went on while the dishes got done?",
      zh: "投影上是一盒洗碗片。底下的折线起起伏伏，讲的是三十多种情绪。原来洗一回碗，心里也能有这么多事。",
    },
  },
  {
    label: { en: "03 / Drifting off", zh: "03 / 走神" }, kicker: { en: "Drifting off / 03", zh: "走神 / 03" },
    title: { en: "Guilty\npleasure", zh: "有点心虚的\n快乐" },
    copy: {
      en: "My mind wandered back to the phrase “guilty pleasure.” Sometimes I suspect the guilt is half the fun.",
      zh: "我又想起 guilty pleasure。有时候，那一点点过意不去，兴许就是快乐的一部分。",
    },
  },
  {
    label: { en: "04 / Two words", zh: "04 / 两个词" }, kicker: { en: "Two words / 04", zh: "两个词 / 04" },
    title: { en: "Taken apart", zh: "分开写写看" },
    copy: {
      en: "Give me two boxes, one for guilt, one for pleasure. I can tick both. Reading them back, I barely recognise the feeling.",
      zh: "内疚一栏，快乐一栏，我倒是都能打个勾。可是分开来念，怎么又不大像刚才那种心情了？",
    },
  },
  {
    label: { en: "05 / A question", zh: "05 / 提问" }, kicker: { en: "A question / 05", zh: "提问 / 05" },
    title: { en: "What gets\nleft out?", zh: "漏掉的那点\n要紧吗？" },
    copy: {
      en: "I wanted to ask him what mattered more. How closely a category fits the feeling, or how useful it is to a designer?",
      zh: "给情绪归类，难免要舍掉些细微之处。我想问老师，这套分类分得准不准，和设计师用起来顺不顺手，哪个更要紧？",
    },
  },
  {
    label: { en: "06 / In English", zh: "06 / 用英语" }, kicker: { en: "In English / 06", zh: "用英语 / 06" },
    title: { en: "Class was\nover.", zh: "下课了。" },
    copy: {
      en: "In Chinese I could have asked him three times over. I was still working on the English when he suggested a group photo.",
      zh: "用中文，我在心里已经问了好几遍。换成英语，左想右想，一直捱到下课。老师提议大家拍张合照。",
    },
  },
  {
    label: { en: "07 / The group photo", zh: "07 / 合照" }, kicker: { en: "The group photo / 07", zh: "合照 / 07" },
    title: { en: "Afterwards", zh: "镜头这边" },
    copy: {
      en: "I took the photo. That gave me a chance to walk up and ask him. How did I feel afterwards? I’d have to tick more than one box.",
      zh: "我去帮大家拍照。拍完，倒有了开口的由头，终于把问题问了出来。要我填一填那一刻的心情，恐怕得多勾几格。",
    },
  },
] as const;

function Manifesto({ rootRef, active, onSkip, onJournalOpen }: Pick<IndexV9PageProps, "rootRef" | "active" | "onJournalOpen"> & { onSkip: () => void }) {
  const { language } = useLanguage();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentChapter, setCurrentChapter] = useState(0);
  useEffect(() => {
    const root = rootRef.current, section = sectionRef.current, sticky = stickyRef.current, canvas = canvasRef.current;
    if (!active || reduced || !root || !section || !sticky || !canvas) return;
    return mountManifestInk(root, section, sticky, canvas, setCurrentChapter);
  }, [active, reduced, rootRef]);
  const scrollToChapter = (index: number) => {
    const root = rootRef.current, section = sectionRef.current, sticky = stickyRef.current;
    if (!root || !section || !sticky) return;
    const bounds = section.getBoundingClientRect(), rootBounds = root.getBoundingClientRect(), top = parseFloat(getComputedStyle(sticky).top) || 0, range = Math.max(1, section.offsetHeight - sticky.offsetHeight);
    root.scrollTo({ top: root.scrollTop + bounds.top - rootBounds.top - top + range * (.025 + .87 * index / (SHOTS.length - 1)), behavior: reduced ? "instant" : "smooth" });
  };
  return (
    <section ref={sectionRef} id="manifesto" className={`manifesto${reduced ? " reduced" : ""}`} aria-label={language === "zh" ? "合照以后" : "After the group photo"}>
      <div ref={stickyRef} className="manifest-sticky" data-shot={currentChapter} data-cursor="field">
        <canvas ref={canvasRef} id="field" aria-hidden="true" />
        <div className="cine-top"><span id="chapter" className="eyebrow">{SHOTS[currentChapter].label[language]}</span><button className="cine-skip" type="button" data-cursor="link" onClick={onSkip}><span>{language === "zh" ? "到页尾" : "To the footer"}</span><span className="cine-skip__arrow" aria-hidden="true">↓</span></button></div>
        <div className="cine-reel">
          {SHOTS.map((shot, index) => (
            <article key={shot.label.en} className={`cine-shot s${index}`} aria-hidden={!reduced && index !== currentChapter}>
              <div className="shot-kicker">{shot.kicker[language]}</div>
              <h2>{shot.title[language]}</h2>
              <p>{shot.copy[language]}</p>
              {index === SHOTS.length - 1 && (
                <button className="cine-journal" data-cursor="link" type="button"
                  tabIndex={reduced || currentChapter === index ? 0 : -1}
                  onClick={event => onJournalOpen("humanism-in-ai", event.currentTarget)}>
                  {language === "zh" ? "读这篇手记" : "Read my notes"} <span aria-hidden="true">↗</span>
                </button>
              )}
            </article>
          ))}
        </div>
        <div className="cine-bottom"><div className="cine-steps" role="group" aria-label={language === "zh" ? "故事章节" : "Story chapters"}>{SHOTS.map((shot, index) => <button key={shot.label.en} className="cine-dot" data-cue={shot.label[language].split(" / ")[1]} type="button" data-cursor="nav" aria-label={shot.label[language]} aria-current={index === currentChapter ? "step" : "false"} onClick={() => { tactileFeedback("tick"); scrollToChapter(index); }} />)}</div></div>
      </div>
    </section>
  );
}

function ResumeButton({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const { language } = useLanguage();
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    if (!peek) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPeek(false);
    };
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [peek]);

  return (
    <button type="button" className="desk-cv" aria-haspopup="dialog" aria-expanded={open}
      data-peeking={(peek && !open) || undefined}
      onPointerEnter={event => { if (event.pointerType === "mouse") setPeek(true); }}
      onPointerLeave={() => setPeek(false)}
      onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setPeek(true); }}
      onBlur={() => setPeek(false)}
      onClick={() => { setPeek(false); tactileFeedback("paper"); onOpen(); }}>
      {language === "zh" ? "简历" : "Résumé"} <span aria-hidden="true">↗</span>
    </button>
  );
}

// Only the two small public proofs belong here. Keep editable source files off the site.
function ResumeSheets() {
  return (
    <span className="resume-sheets" aria-hidden="true">
      <img width="357" height="505" src="/visuals/resume/page-2.webp" alt="" draggable={false} />
      <img width="357" height="505" src="/visuals/resume/page-1.webp" alt="" draggable={false} />
    </span>
  );
}

interface IndexV9PageProps {
  rootRef: RootRef;
  active: boolean;
  featuredEntries: readonly ArchiveEntry[];
  allProjectEntries: readonly ArchiveEntry[];
  allProjects: ReactNode;
  articles: readonly JournalArticle[];
  onProjectOpen: (entry: ArchiveEntry, origin?: ThemeZoomOrigin) => void;
  onQuickReadOpen: (...args: ["experience", BioAZProjectId?] | ["education", EducationFolderId?] | ["work"]) => void;
  onJournalOpen: (id: string, trigger: HTMLButtonElement) => void;
  onRoomOpen: () => void;
  onRoomPreload: () => void;
  roomEntryRef?: RefObject<HTMLButtonElement | null>;
  onNavigate: (id: string) => void;
}

export function IndexV9Page({ rootRef, active, featuredEntries, allProjectEntries, allProjects, articles, onProjectOpen, onQuickReadOpen, onJournalOpen, onRoomOpen, onRoomPreload, roomEntryRef, onNavigate }: IndexV9PageProps) {
  const { language, copy } = useLanguage();
  const reduced = useReducedMotion();
  const exploreRef = useRef<(() => void) | null>(null);
  const [resume, setResumeOpen] = useReaderState<boolean>("resume");
  const resumeOpen = resume === true;
  const journalRef = useRef<HTMLDivElement | null>(null);

  const [imageEntry, setImageEntry] = useState<ArchiveEntry | null>(null);
  const [sectionDialog, setSectionDialog] = useState<"works" | "journal" | null>(null);
  const directoryReturn = useRef<ReturnType<typeof currentIndexReturn>>(undefined);
  const directoryOpener = useRef<HTMLButtonElement | null>(null);
  const worksActionRef = useRef<HTMLButtonElement | null>(null);
  const journalActionRef = useRef<HTMLButtonElement | null>(null);
  const chapter = useChapterInk(rootRef, active, reduced);
  const onImageClose = useCallback(() => setImageEntry(null), []);
  const projects = featuredEntries.length ? featuredEntries : allProjectEntries.slice(0, 3);
  const journalList = articles;
  const journalReadingLabel = (article: JournalArticle) => {
    if (article.status === "source") return language === "zh" ? "全文在微信" : "Via WeChat";
    return language === "en" && article.originalLanguage === "zh" ? "In Chinese" : "";
  };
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

  const openDirectory = (kind: "works" | "journal", opener: HTMLButtonElement | null) => {
    directoryOpener.current = opener;
    setSectionDialog(kind);
  };
  const closeSectionDialog = () => {
    const target = directoryOpener.current ?? (sectionDialog === "works" ? worksActionRef.current : journalActionRef.current);
    directoryOpener.current = null;
    setSectionDialog(null);
    requestAnimationFrame(() => {
      if (target?.isConnected && !target.closest("[inert]")) target.focus({ preventScroll: true });
    });
  };

  // Leave the contents mounted behind the reader. A reload or Forward
  // restores the matching directory from the detail entry as well.
  useLayoutEffect(() => {
    if (!active) {
      const bookmark = currentIndexReturn();
      if (bookmark?.directory && (bookmark.section === "works" || bookmark.section === "journal")) {
        directoryReturn.current = bookmark;
        setSectionDialog(bookmark.section);
      }
      return;
    }
    const saved = directoryReturn.current;
    if (!saved || !sectionDialog) return;
    const content = rootRef.current?.querySelector<HTMLElement>("dialog[open] .v9-index-dialog__content");
    if (!content) return;
    const row = content.querySelectorAll("button")[saved.directoryIndex ?? 0];
    directoryReturn.current = undefined;
    if (!row) return;
    const top = Math.max(0, Math.min(saved.directoryOffset ?? 0, content.clientHeight - 44));
    content.scrollBy({ top: row.getBoundingClientRect().top - content.getBoundingClientRect().top - top, behavior: "instant" });
    row.focus({ preventScroll: true });
  }, [active, sectionDialog, rootRef]);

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

  const scrollTo = (id: string) => onNavigate(id);
  const navItems = [["works", language === "zh" ? "作品" : "Works"], ["journal", language === "zh" ? "手记" : "Journal"], ["experience", language === "zh" ? "实习" : "Experience"], ["education", language === "zh" ? "教育" : "Education"]] as const;
  const startRoomEntry = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus({ preventScroll: true });
    tactileFeedback("press");
    onRoomPreload();
    onRoomOpen();
  };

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
          <BrushStamp />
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
      <header className="nav" data-chapter={chapter}>
        <span className="ink-trail" aria-hidden="true" />
        <div className="wrap nav-inner">
          <div className="nav-brand">
            <a className="nav-logo" href="#index" aria-label="Four Hearts" data-cursor="clover" onClick={(event) => { event.preventDefault(); scrollTo("top"); }}><InkMark paths={PATHS} /><span className="nav-wordmark"><strong>FOUR<br />HEARTS</strong></span></a>
          </div>
          <nav className="nav-links" aria-label={copy.navigation}>{navItems.map(([id, label]) => <a key={id} href={`#${id}`} className={chapter === id ? "active" : ""} data-cursor="nav" aria-current={chapter === id ? "location" : undefined} onClick={(event) => { event.preventDefault(); scrollTo(id); }}><span>{label}<InkLine kind={id} /></span></a>)}</nav>
          <div className="nav-right"><SoundSwitch /><IndexLanguageSwitch rootRef={rootRef} reduced={reduced} /><button ref={roomEntryRef} className="nav-room" type="button" data-cursor="portal" aria-label={copy.enterRoom} onPointerEnter={e => { if (e.pointerType !== "touch") onRoomPreload(); }} onFocus={onRoomPreload} onClick={startRoomEntry}><StudioDoor /><span className="room-name">{language === "zh" ? "空间" : "Room"} <b>↗︎</b></span></button></div>
        </div>
      </header>
      {/* Keep the #index route distinct from the DOM anchor. Otherwise history.back() also scrolls to the hero. */}
      <section id="top" className="wrap desk-intro" aria-labelledby="desk-name">
        <div className="desk-type">
          <p className="desk-hello">{language === "zh" ? "你好，我是" : "Hi, I’m"}</p>
          <h1 id="desk-name">Olivia Wong</h1>
          <p className="desk-bio">{language === "zh"
            ? <>我在同济大学读研，做 <strong>AI 产品和交互设计</strong>。<span className="desk-pause">我叫王心蕊。名字里有四颗心，三颗藏在「蕊」里。</span></>
            : <>I’m a graduate student at Tongji University. I design <strong>AI products and interactions</strong>.<span className="desk-pause">My Chinese name is 王心蕊. Look closely and you’ll find four hearts, one 心 and three more tucked inside 蕊.</span></>}</p>
          <div className="desk-actions">
            <a href="#works" onClick={(event) => { event.preventDefault(); scrollTo("works"); }}>{language === "zh" ? "看作品" : "View work"} <span aria-hidden="true">↓</span></a>
            <ResumeButton open={resumeOpen} onOpen={() => setResumeOpen(true)} />
            <button type="button" className="desk-explore" aria-controls="lab" onClick={() => {
              tactileFeedback("tick");
              const root = rootRef.current;
              const about = root?.querySelector("#about");
              const lab = about?.querySelector("#lab");
              const navHeight = root?.querySelector(".nav")?.clientHeight ?? 0;
              const fits = root && about && lab && lab.getBoundingClientRect().bottom - about.getBoundingClientRect().top + navHeight <= root.clientHeight;
              scrollTo(fits ? "about" : "lab");
              exploreRef.current?.();
            }}><BrandMark variant="color" />{language === "zh" ? "逛逛" : "Explore"}</button>
          </div>
        </div>
        <DeskPrint enter={startRoomEntry} prepare={onRoomPreload} />
        <ResumeSheets />
      </section>
      <IndexDialog open={resumeOpen} title="Olivia Wong · 王心蕊" eyebrow={language === "zh" ? "简历" : "Résumé"} closeLabel={language === "zh" ? "关闭简历" : "Close résumé"} onClose={() => setResumeOpen(null)}>
        <div className="desk-resume">
          <div className="desk-resume__contact">
            <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a><a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">GitHub ↗</a></p>
          </div>
          {resumeOpen && <ResumePages />}
          <section><h3>{copy.educationLabel}</h3><strong>{copy.educationTitle}</strong><p>{copy.educationBody}</p></section>
          <section><h3>{copy.experienceLabel}</h3><strong>{copy.experienceTitle}</strong><p>{copy.experienceBody}</p></section>
          <section><h3>{copy.selectedWorkLabel}</h3>
            {projects.map((entry) => <p key={entry.id}><strong>{projectText(entry, language).title}</strong> · {entry.year}<br />{projectText(entry, language).summary}</p>)}
          </section>
        </div>
      </IndexDialog>
      <section id="works" className="wrap desk-works">
        <span id="selected-works" className="section-anchor" aria-hidden="true" />
        <div className="section-heading"><h2>{language === "zh" ? "精选作品" : "Selected Works"}<InkLine kind="works" /></h2><span className="line" /><IndexSectionAction kind="works" buttonRef={worksActionRef} label={language === "zh" ? "打开作品目录" : "Open project index"} onClick={() => openDirectory("works", worksActionRef.current)} /></div>
        <WorkReel active={active} entries={projects} reduced={reduced}>
          {(entry, index) => <WorkCard key={entry.id} entry={entry} index={index} onOpen={(origin) => onProjectOpen(entry, origin)} onImage={setImageEntry} />}
        </WorkReel>
        <div className="desk-work-links">
          <button type="button" onClick={event => openDirectory("works", event.currentTarget)}>{language === "zh" ? "全部作品" : "All projects"} ({allProjectEntries.length}) ↗</button>
          <button type="button" onClick={() => onQuickReadOpen("work")}>{language === "zh" ? "快速阅读" : "Quick Read"} ↗</button>
        </div>
      </section>
      <section id="about" className="wrap hero">
        <div className="hero-copy">
          <h2>{language === "zh" ? "敲门和应门之间" : "The wait after a knock"}</h2>
          <AboutLinks projects={projects} articles={journalList}>
            {language === "zh" ? (
              <>敲了门，得容人家搁下手里的东西，穿过半间屋子，来给你开门。做 KNOCK KNOCK 的时候，我老惦记着这几步路。一个小机器人，要等多久再亮灯，才像是在应门？<br /><br />我的<a className="inline" data-cursor="link" href="#works" onClick={(event) => { event.preventDefault(); scrollTo("works"); }}>作品 ↗︎</a>和一些<a className="inline pink" data-cursor="link" href="#journal" onClick={(event) => { event.preventDefault(); scrollTo("journal"); }}>手记 ↗︎</a>都在这儿。代码在 <a className="inline blue" data-cursor="link" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">GitHub ↗︎</a>。</>
            ) : (
              <>When you knock, it takes someone a moment to put down what they’re holding and cross the room. I kept thinking about those few steps while working on KNOCK KNOCK. How long should a little robot wait before its light comes on?<br /><br />Here are my <a className="inline" data-cursor="link" href="#works" onClick={(event) => { event.preventDefault(); scrollTo("works"); }}>projects ↗︎</a> and a few of my <a className="inline pink" data-cursor="link" href="#journal" onClick={(event) => { event.preventDefault(); scrollTo("journal"); }}>notes ↗︎</a>. My code is on <a className="inline blue" data-cursor="link" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">GitHub ↗︎</a>.</>
            )}
          </AboutLinks>
          <div className="hero-contact"><ContactLinks compact /></div>
        </div>
        <CloverLab explore={exploreRef} active={active} featuredEntries={featuredEntries} articles={articles} onNavigate={onNavigate} />
      </section>
      <section id="journal" className="wrap section">
        <span className="wind-mark m2" aria-hidden="true">↗︎</span>
        <JournalShelf articles={journalList} railRef={journalRef}
          readingLabel={journalReadingLabel} previewArticle={previewArticle}
          onPreview={setPreviewArticle} onOpen={onJournalOpen}
          heading={
            <div className="section-heading reveal"><h2><i>{language === "zh" ? "手记" : "Journal"}</i><InkLine kind="journal" /></h2><span className="line" /><span className="count">{String(journalList.length).padStart(2, "0")}</span><IndexSectionAction kind="journal" buttonRef={journalActionRef} label={language === "zh" ? "打开手记目录" : "Open Journal index"} onClick={() => openDirectory("journal", journalActionRef.current)} /></div>
          }
        />
      </section>
      <section className="wrap section records">
        <span className="wind-mark m3" aria-hidden="true">{`{ · }`}</span>
        <article id="experience" className="record">
          <div className="section-heading reveal"><h2>{language === "zh" ? "实习" : "Internship"}<InkLine kind="experience" /></h2><span className="line" /><IndexSectionAction kind="experience" label={language === "zh" ? "打开实习档案" : "Open experience archive"} onClick={() => onQuickReadOpen("experience")} /></div>
          <IndexLanyard onOpen={project => onQuickReadOpen("experience", project)} />
        </article>
        <article id="education" className="record">
          <div className="section-heading reveal"><h2>{language === "zh" ? "教育" : "Education"}<InkLine kind="education" /></h2><span className="line" /><IndexSectionAction kind="education" label={language === "zh" ? "打开教育档案" : "Open education archive"} onClick={() => onQuickReadOpen("education")} /></div>
          <div className="record-content record-rail folder-rail">
            {educationFolders.map((folder) => (
              <EducationFolder key={folder.id} folder={folder} onOpen={() => onQuickReadOpen("education", folder.id)} />
            ))}
          </div>
        </article>
      </section>
      <Manifesto rootRef={rootRef} active={active} onJournalOpen={onJournalOpen} onSkip={() => scrollTo("closing")} />
      <footer id="closing" className="wrap footer">
        <div className="footer-main"><div><div className="eyebrow">{language === "zh" ? "王心蕊 · 上海" : "Olivia Wong · Shanghai"}</div><h2>{language === "zh" ? "来信" : <>Write to <i>me</i></>}</h2><p className="footer-about">{language === "zh" ? <>如果你读到半路想起一件自己的事，<br />写来给我听吧。</> : "If something here reminded you of a story of your own, I’d love to hear it."}</p></div><IndexFooterClover label={language === "zh" ? "转一转四叶草" : "Turn the Four Hearts mark"}><BrandMark variant="color" className="footer-clover-art" /></IndexFooterClover></div>
        <div className="footer-bottom"><div className="footer-signature"><span>Olivia Wong</span><span>王心蕊</span></div><div className="footer-links"><a className="footer-contact" href={`mailto:${CONTACT_EMAIL}`} data-cursor="link"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 6.5h17v11h-17zM4 7l8 6 8-6" /></svg><span>{language === "zh" ? "联系我" : "Email me"}</span></a><button className="footer-back-top" type="button" data-cursor="link" aria-label={copy.backToTop} title={copy.backToTop} onClick={() => onNavigate("top")}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5m-6 6 6-6 6 6" /></svg></button></div></div>
      </footer>
      <StickerCanvas rootRef={rootRef} active={active} />

      {imageEntry && <ImageDialog entry={imageEntry} onClose={onImageClose} />}
      <IndexDialog open={active && sectionDialog === "works"} eyebrow={language === "zh" ? "作品" : "WORK"}
        title={language === "zh" ? "项目目录" : "Project index"} closeLabel={language === "zh" ? "关闭目录" : "Close index"} onClose={closeSectionDialog}>
        {allProjects}
      </IndexDialog>
      <IndexDialog open={active && sectionDialog === "journal"} eyebrow={language === "zh" ? "手记" : "JOURNAL"}
        title={language === "zh" ? "手记目录" : "Journal index"} closeLabel={language === "zh" ? "关闭目录" : "Close index"} onClose={closeSectionDialog}>
        <ol className="v9-journal-index">
          {journalList.map((article, index) => {
            const label = journalReadingLabel(article);
            return (
              <li key={article.id}>
                <button type="button" data-cursor="link" onClick={event => {
                  event.currentTarget.focus({ preventScroll: true });
                  onJournalOpen(article.id, event.currentTarget);
                }}>
                  <span className="v9-journal-index__number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="v9-journal-index__text">
                    <strong>{article.title[language]}</strong>
                    <small>{label && <span className="v9-journal-index__edition">{label} · </span>}{article.summary[language]}</small>
                  </span>
                  <span className="v9-journal-index__arrow" aria-hidden="true">↗︎</span>
                </button>
              </li>
            );
          })}
        </ol>
      </IndexDialog>
    </div>
  );
}
