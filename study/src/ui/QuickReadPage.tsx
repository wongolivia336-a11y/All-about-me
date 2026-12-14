import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { ArchiveEntry } from "../data/library";
import { quickReadPageIds, type QuickReadPageId } from "../data/quickRead";
import { projectText, themeText, useLanguage } from "../i18n";
import type { ThemeZoomOrigin } from "../brand/Heartwheel";
import { LanguageSwitch } from "./LanguageSwitch";
import { ExperienceBadgeScene, type BadgeItem } from "./ExperienceBadgeScene";
import { EducationArchive } from "./EducationArchive";
import type { EducationFolderId } from "../data/education";
import "./QuickReadPage.css";

const pageIndex: Record<QuickReadPageId, number> = { experience: 1, education: 2, work: 3 };

type QuickReadPageProps = {
  pageId: QuickReadPageId;
  initialProjectId?: string;
  educationFolder?: EducationFolderId;
  backLabel?: string;
  entries: ArchiveEntry[];
  onBack: () => void;
  onNavigate: (pageId: QuickReadPageId) => void;
  onProjectOpen: (entry: ArchiveEntry, origin?: ThemeZoomOrigin) => void;
};

function ExperiencePage({ language }: { language: "en" | "zh" }) {
  const { copy } = useLanguage();
  const [selected, setSelected] = useState(0);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  const zh = language === "zh";
  const items = useMemo<BadgeItem[]>(() => zh
    ? [
        { title: "BioAZ", role: "AI 产品与 Agent 工作流设计", accent: "#8399ad", illustration: "/visuals/quick-read/experience/bioaz-workflow.png", description: copy.experienceBody },
      ]
    : [
        { title: "BioAZ", role: "AI product and agent workflow design", accent: "#8399ad", illustration: "/visuals/quick-read/experience/bioaz-workflow.png", description: copy.experienceBody },
      ], [zh, copy.experienceBody]);

  const visibleItems = items;
  const active = visibleItems[selected] ?? visibleItems[0];
  const selectBadge = (index: number) => { setSelected(index); setFlipped((current) => current !== index ? null : current); };
  const toggleBadge = (index: number) => setFlipped((current) => current === index ? null : index);
  return (
    <div className="quick-read-page__content quick-read-page__content--experience">
      <div className="quick-read-page__intro">
        <p className="quick-read-page__eyebrow">01 / {zh ? "实习经历 · 工牌档案" : "EXPERIENCE · BADGE ARCHIVE"}</p>
        <h1 id="quick-read-title" tabIndex={-1}>{zh ? "在 BioAZ 做设计" : "Designing at BioAZ"}</h1>
        <p>{reducedMotion
          ? (zh ? "点工牌翻面。" : "Tap the badge to turn it over.")
          : (zh ? "拉拉挂绳，或点工牌翻面。" : "Tug the cord or tap the badge to turn it over.")}</p>
      </div>
      <div className="quick-read-page__badge-stage">
        <ExperienceBadgeScene items={visibleItems} selectedIndex={selected} flippedIndex={flipped} onSelect={selectBadge}
          onFlip={toggleBadge} onFlipBack={() => setFlipped(null)} reducedMotion={reducedMotion} language={language} />
        <article className="quick-read-page__badge-detail" style={{ "--item-accent": active.accent } as CSSProperties}>
          <p className="quick-read-page__eyebrow">{zh ? "工作档案" : "WORK NOTE"}</p>
          <h2>{active.title}</h2>
          <p className="quick-read-page__badge-role">{active.role}</p>
          <ol className="quick-read-page__badge-trail" aria-label={zh ? "关注的工作环节" : "Workflow stages"}>
            {(zh ? ["整理", "审阅", "交接"] : ["Organize", "Review", "Hand off"]).map((label) => <li key={label}>{label}</li>)}
          </ol>
          <p className="quick-read-page__badge-description">{active.description}</p>
        </article>
      </div>
    </div>
  );
}

function WorkPage({ language, entries, initialProjectId, onProjectOpen }: {
  initialProjectId?: string;
  language: "en" | "zh";
  entries: ArchiveEntry[];
  onProjectOpen: QuickReadPageProps["onProjectOpen"];
}) {
  const zh = language === "zh";
  const featuredEntries = entries.slice(0, 3);
  const [selectedIndex, setSelectedIndex] = useState(() => Math.max(0, featuredEntries.findIndex(entry => entry.id === initialProjectId)));
  const posterRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const illustrations: Record<string, string> = {
    "bioaz-agent-workbench": "/visuals/quick-read/work/bioaz-agent-workbench.png",
    "knock-knock": "/visuals/quick-read/work/knock-knock-care.png",
    qiaopi: "/visuals/quick-read/work/qiaopi-letter-routes.png",
  };
  const selectedEntry = featuredEntries[selectedIndex];
  const selectedText = selectedEntry ? projectText(selectedEntry, language) : null;
  const selectedTheme = selectedEntry ? themeText(selectedEntry.primaryTheme, language) : null;
  const selectPoster = (index: number) => {
    if (!featuredEntries.length) return;
    setSelectedIndex((index + featuredEntries.length) % featuredEntries.length);
  };
  return (
    <div className="quick-read-page__content quick-read-page__content--work">
      <div className="quick-read-page__intro">
        <p className="quick-read-page__eyebrow">03 / {zh ? "精选作品 · 海报墙" : "SELECTED WORK · POSTER WALL"}</p>
        <h1 id="quick-read-title" tabIndex={-1}>{zh ? "从一张海报开始。" : "Pick a poster"}</h1>
        <p>{zh ? "点海报读简介，也可以用左右方向键翻页。" : "Choose a poster for a preview, or use the left and right arrow keys."}</p>
      </div>

      <div className="quick-read-page__poster-grid">
        {featuredEntries.map((entry, index) => {
          const localized = projectText(entry, language);
          const definition = themeText(entry.primaryTheme, language);
          const illustration = illustrations[entry.id];
          return (
              <article className="quick-read-page__poster-card" key={entry.id} style={{ "--poster-accent": definition.accent } as CSSProperties}>
              <button
                ref={(node) => { posterRefs.current[index] = node; }}
                type="button"
                className="quick-read-page__poster-open"
                data-selected={selectedIndex === index ? "true" : "false"}
                aria-pressed={selectedIndex === index}
                aria-label={`${localized.title} — ${selectedIndex === index ? (zh ? "当前选中海报" : "Selected poster") : (zh ? "选择海报" : "Select poster")}`}
                onClick={() => selectPoster(index)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                  event.preventDefault();
                  const next = (index + (event.key === "ArrowRight" ? 1 : -1) + featuredEntries.length) % featuredEntries.length;
                  selectPoster(next);
                  posterRefs.current[next]?.focus();
                }}
              >
                <span className="quick-read-page__poster-art" data-art={illustration ? "cutout" : "cover"}>
                  {illustration
                    ? <img className="quick-read-page__poster-cutout" src={illustration} alt="" loading="lazy" decoding="async" />
                    : entry.cover
                      ? <img src={entry.cover} alt="" loading="lazy" decoding="async" />
                      : <span className="quick-read-page__poster-fallback">{definition.shortLabel}</span>}
                  <span className="quick-read-page__poster-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="quick-read-page__poster-open-label">{zh ? "查看故事" : "VIEW STORY"} <i aria-hidden="true">↗</i></span>
                </span>
                <span className="quick-read-page__poster-meta"><span>{definition.label}</span><span>{entry.year}</span></span>
                <strong>{localized.title}</strong>
                <span className="quick-read-page__poster-summary">{localized.summary}</span>
              </button>
            </article>
          );
        })}
      </div>

      {selectedEntry && selectedText && selectedTheme && (
        <section className="quick-read-page__work-detail" aria-live="polite" aria-atomic="true">
          <div className="quick-read-page__work-story" key={selectedEntry.id}>
            <p className="quick-read-page__eyebrow">{String(selectedIndex + 1).padStart(2, "0")} / {selectedTheme.label} · {selectedEntry.year}</p>
            <h2>{selectedText.title}</h2>
            <p>{selectedText.summary}</p>
          </div>
          <div
            className="quick-read-page__work-controls"
            role="group"
            aria-label={zh ? "浏览精选项目" : "Browse selected projects"}
            style={{ "--work-progress": `${((selectedIndex + 1) / featuredEntries.length) * 100}%` } as CSSProperties}
          >
            <button type="button" className="quick-read-page__work-turn" onClick={() => selectPoster(selectedIndex - 1)} aria-label={zh ? "上一张海报" : "Previous poster"}>←</button>
            <span>{String(selectedIndex + 1).padStart(2, "0")} / {String(featuredEntries.length).padStart(2, "0")}</span>
            <button type="button" className="quick-read-page__work-turn" onClick={() => selectPoster(selectedIndex + 1)} aria-label={zh ? "下一张海报" : "Next poster"}>→</button>
            <button
              type="button"
              className="quick-read-page__work-open"
              data-project-entry={selectedEntry.id}
              data-project-context="quick-read"
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                const rect = event.currentTarget.getBoundingClientRect();
                onProjectOpen(selectedEntry, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
              }}
            >
              {zh ? "打开项目档案" : "Open project file"}<span aria-hidden="true">↗</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export function QuickReadPage({ pageId, initialProjectId, educationFolder = "tongji", backLabel, entries, onBack, onNavigate, onProjectOpen }: QuickReadPageProps) {
  const { language, copy } = useLanguage();
  const rootRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  if (returnFocusRef.current === null && typeof document !== "undefined") {
    const opener = document.activeElement;
    if (opener instanceof HTMLElement && opener !== document.body) returnFocusRef.current = opener;
  }
  const zh = language === "zh";
  const titles: Record<QuickReadPageId, string> = zh
    ? { experience: "实习经历", education: "教育与研究", work: "精选作品" }
    : { experience: "Experience", education: "Education", work: "Selected work" };

  useLayoutEffect(() => {
    // A tab has its own beginning. Covering it with a project keeps its place.
    rootRef.current?.scrollTo({ top: 0, behavior: "instant" });
    rootRef.current?.focus({ preventScroll: true });
  }, [pageId]);

  useEffect(() => () => {
    const target = returnFocusRef.current;
    if (!target?.isConnected) return;
    window.requestAnimationFrame(() => {
      if (target.closest("[inert], [aria-hidden='true']")) return;
      target.focus({ preventScroll: true });
    });
  }, []);

  const trapFocus = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onBack();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )).filter((element) => element.offsetParent !== null);
    if (!controls.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === rootRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <section
      ref={rootRef}
      className="quick-read-page"
      data-page={pageId}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-read-title"
      tabIndex={-1}
      onKeyDown={trapFocus}
    >
      <header className="quick-read-page__header">
        <button type="button" className="hud__btn quick-read-page__back" onClick={onBack}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.8 4.6 7.4 10l5.4 5.4M7.7 10h8" /></svg>
          <span>{backLabel ?? copy.quickReadBack}</span>
        </button>
        <nav className="quick-read-page__steps" aria-label={zh ? "快速了解页面" : "Quick read pages"}>
          {quickReadPageIds.map((id) => (
            <button key={id} type="button" data-step={id} aria-current={id === pageId ? "page" : undefined} onClick={() => onNavigate(id)}>
              <span>{String(pageIndex[id]).padStart(2, "0")}</span>{titles[id]}
            </button>
          ))}
        </nav>
        <LanguageSwitch className="quick-read-page__language" />
      </header>

      {pageId === "experience" && <ExperiencePage language={language} />}
      {pageId === "education" && <EducationArchive language={language} initialFolder={educationFolder} />}
      {pageId === "work" && <WorkPage language={language} initialProjectId={initialProjectId} entries={entries} onProjectOpen={onProjectOpen} />}
      <footer className="quick-read-page__footer"><span>FOUR HEARTS · OLIVIA WONG</span><span>{String(pageIndex[pageId]).padStart(2, "0")} / 03</span></footer>
    </section>
  );
}
