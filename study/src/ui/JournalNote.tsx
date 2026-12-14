import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { journalGenres, type JournalArticle, type JournalGenre } from "../data/journal";
import { useLanguage } from "../i18n";
import { tactileFeedback } from "../interaction/tactile";
import "./JournalNote.css";

type Shelf = JournalGenre | "all";
const genres = Object.keys(journalGenres) as JournalGenre[];

// The margin drawings pick up a detail from each piece of writing.
const drawings: Record<string, string> = {
  "humanism-in-ai": "M4 23Q28 -3 63 19Q37 44 5 24M7 21Q29 -1 60 18M30 11C19 17 24 32 35 30C50 27 47 7 31 11M34 15C25 19 31 27 36 25C41 23 40 15 34 15M34 20l2 1-2 2M14 11l-3-4M26 6l-1-4M42 6l2-4M55 10l4-4",
  "intelligence-as-utility": "M23 30C24 23 11 20 19 9C28 -2 48 3 45 17C44 22 38 24 38 29L24 31M26 34l10-1M27 37l8-1M29 28l-3-12q5 6 10-2l-2 14M11 15l-8-1M13 6l-5-4M48 6l6-5M51 14l9-1M50 22l5 3M12 24l-6 4",
  "ai-product-organization": "M25 3l15-1 1 9-16 1zM33 12v8M10 26l1-6 44-2 1 7M3 28l14-1 1 9-14 1zM33 20l-1 6M25 27l15-1 1 10-15 1zM48 26l14-1 1 9-13 2zM39 34q-7-14-17 0m14-3 4 3 1-5",
  cocoon: "M2 29q6-4 11 0t10 0 11 0 11 0 10 0 11 0M6 35q6-3 11 0m16-1 8-1M9 27q10-10 17-6 5-5 10-1l15 7M23 20l2-10 7-4 5 5-2 8M21 12l10-8 9 7M30 17l1-4 3 1M45 6q3-2 6 2 0-4 5-5M53 14q2-2 5 1l4-3",
  "blood-sun": "M4 23Q32 21 62 22M12 21C11 6 32 -3 44 8Q51 12 51 21M10 27l43-1M26 30l16 1M14 36l21-1M17 17l12-8m-8 11 17-13m-10 12 15-10M34 19l12-7m-6 8 8-4M54 6l5-3M51 3l1-2",
  absurdity: "M10 5l40 3-21 14zM30 23l-1 13m-9 0 19 1M18 11q12 4 23 0M26 14q2 5 7 1M34 12L48 1M45 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M4 25l7-1m-4-4v9M50 20q3 5 6 5-5 1-5 7-1-5-7-6 6-1 6-6",
  "a-dream": "M32 3C9 6 11 36 31 36Q43 35 47 25C31 30 22 14 32 3ZM12 15q-7 16 11 23M39 4q1 8 7 8-6 2-7 8 0-7-6-8 6-2 6-8M54 14v10m-5-5h10M4 7l6 2m-2-5-2 8",
  "wechat-source-02": "M12 19a15 15 0 1 0 30 0 15 15 0 1 0-30 0M26 34q7 2 17-1t20 2m-16-3 3 1m4-1 4 1M28 8a3 3 0 1 1-1 0M18 15a3 3 0 1 1-1 0M29 24a3 3 0 1 1-1 0M35 14a3 3 0 1 1-1 0M26 19l2-1",
};

interface NoteProps {
  article: JournalArticle;
  readingLabel: string;
  index: number;
  previewed: boolean;
  onPreview: (id: string | null) => void;
  onOpen: (id: string, trigger: HTMLButtonElement) => void;
}

function JournalNote({ article, readingLabel, index, previewed, onPreview, onOpen }: NoteProps) {
  const { language, copy } = useLanguage();
  const input = useRef("mouse");
  const title = article.title[language];
  const genre = journalGenres[article.genre][language];
  const zh = language === "zh";
  const secondTap = article.status === "source"
    ? (zh ? "再点一次，看导语" : "Tap again for the intro")
    : (zh ? "再点一次，读全文" : "Tap again to read");
  const action = previewed ? secondTap : copy.journalPaperOpen;
  const show = (button: HTMLButtonElement) => {
    const rail = button.closest<HTMLElement>(".journal-grid");
    onPreview(article.id);
    if (!rail) return;
    const item = button.getBoundingClientRect(), bounds = rail.getBoundingClientRect();
    rail.scrollTo({
      left: rail.scrollLeft + item.left + (item.width - bounds.width) / 2 - bounds.left,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <button className={`note${previewed ? " unfolded" : ""}`} data-note={index} data-genre={article.genre}
      data-cursor="paper" type="button" aria-haspopup="dialog"
      aria-label={[title, genre, readingLabel, action].filter(Boolean).join(" — ")}
      onPointerDown={event => { input.current = event.pointerType; }}
      onKeyDown={event => { if (event.key === "Escape" && previewed) onPreview(null); }}
      onClick={event => {
        tactileFeedback("paper");
        if (event.detail && input.current !== "mouse" && !previewed) show(event.currentTarget);
        else onOpen(article.id, event.currentTarget);
      }}>
      <span className="note-art" aria-hidden="true">
        <span className="note-letter">
          <span className="note-print">
            <span className="note-edition"><span>{String(index + 1).padStart(2, "0")}</span> {genre}</span>
            <strong>{title}</strong>
            <span className="note-line">{article.pullQuote?.[language] ?? article.summary[language]}</span>
            <span className="note-turn">{previewed ? (article.status === "source"
              ? (zh ? "轻点读导语" : "Read intro") : (zh ? "轻点读全文" : "Tap to read"))
              : readingLabel || (zh ? "读下去" : "Read on")}
              <svg viewBox="0 0 32 14" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                <path d="M1 9Q11 10 28 5M22 1Q25 4 30 5L23 12" />
              </svg>
            </span>
            {drawings[article.id] && <svg className="note-sketch" viewBox="0 0 68 40" fill="none"
              stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
              <path d={drawings[article.id]} />
            </svg>}
          </span>
          <span className="note-fold" />
        </span>
        <span className="note-ruffle">
          <span className="note-fibre note-fibre--ball" />
          <span className="note-fibre note-fibre--loose" />
          <span className="note-fibre note-fibre--crease" />
        </span>
      </span>
    </button>
  );
}

interface ShelfProps extends Pick<NoteProps, "onPreview" | "onOpen"> {
  heading: ReactNode;
  articles: readonly JournalArticle[];
  railRef: RefObject<HTMLDivElement | null>;
  readingLabel: (article: JournalArticle) => string;
  previewArticle: string | null;
}

export function JournalShelf({ heading, articles, railRef, readingLabel, previewArticle, onPreview, onOpen }: ShelfProps) {
  const { language, copy } = useLanguage();
  const zh = language === "zh";
  const [shelf, setShelf] = useState<Shelf>("all");
  const [edges, setEdges] = useState({ start: true, end: true });

  // Deal one sheet from each stack. Keep the archive order and folio numbers intact.
  const stacks = genres.map(key => articles.filter(article => article.genre === key));
  const mixed = Array.from({ length: Math.max(0, ...stacks.map(stack => stack.length)) },
    (_, row) => stacks.flatMap(stack => stack.slice(row, row + 1))).flat();
  const shown = shelf === "all" ? mixed : stacks[genres.indexOf(shelf)];

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollTo({ left: 0, behavior: "instant" });
    const measure = () => {
      const start = rail.scrollLeft <= 1;
      const end = rail.scrollWidth - rail.clientWidth - rail.scrollLeft <= 1;
      setEdges(prev => prev.start === start && prev.end === end ? prev : { start, end });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    if (rail.firstElementChild) observer.observe(rail.firstElementChild);
    rail.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", measure);
    };
  }, [shelf, railRef, shown.length]);

  function select(key: Shelf) {
    onPreview(null);
    setShelf(key);
  }

  function turn(direction: number) {
    const rail = railRef.current;
    if (!rail) return;
    const [first, second] = rail.querySelectorAll<HTMLElement>(".note");
    if (!second) return;
    const step = second.offsetLeft - first.offsetLeft;
    const page = Math.max(1, Math.round(rail.clientWidth / step));
    rail.scrollBy({
      left: direction * page * step,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <>
      <div className="journal-head">
        {heading}
        <div role="group" className="journal-kinds" aria-label={zh ? "按题材筛选手记" : "Filter journal by genre"}>
          {(["all", ...genres] as const).map((key, i) => {
            const count = key === "all" ? articles.length : stacks[i - 1].length;
            return count > 0 && (
              <button type="button" key={key} data-genre={key} aria-pressed={shelf === key}
                onClick={() => select(key)} data-cursor="link">
                {key === "all" ? (zh ? "全部" : "All") : journalGenres[key][language]}
                <sup>{count}</sup>
              </button>
            );
          })}
        </div>
        {!(edges.start && edges.end) && <div className="journal-paging">
          <button type="button" disabled={edges.start} onClick={() => turn(-1)}
            aria-label={zh ? "上一组手记" : "Previous journal entries"}>←</button>
          <button type="button" disabled={edges.end} onClick={() => turn(1)}
            aria-label={zh ? "下一组手记" : "Next journal entries"}>→</button>
        </div>}
      </div>
      <div ref={railRef} className="journal-grid" role="region" aria-label={copy.journalTitle}
        tabIndex={edges.start && edges.end ? -1 : 0} data-cursor="drag">
        {shown.map(article => <JournalNote key={article.id} article={article} readingLabel={readingLabel(article)}
          index={articles.indexOf(article)} previewed={previewArticle === article.id} onPreview={onPreview} onOpen={onOpen} />)}
      </div>
    </>
  );
}
