import { useRef } from "react";
import type { JournalArticle } from "../data/journal";
import { useLanguage } from "../i18n";
import { tactileFeedback } from "../interaction/tactile";
import "./JournalNote.css";

interface NoteProps {
  article: JournalArticle;
  readingLabel: string;
  index: number;
  previewed: boolean;
  onPreview: (id: string | null) => void;
  onOpen: (id: string, trigger: HTMLButtonElement) => void;
}

export function JournalNote({ article, readingLabel, index, previewed, onPreview, onOpen }: NoteProps) {
  const { language, copy } = useLanguage();
  const input = useRef("mouse");
  const title = article.title[language];
  const topics = article.dateLabel?.[language] ?? article.topics[language].slice(0, 2).join(" · ");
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
    <button className={`note reveal${previewed ? " unfolded" : ""}`} data-note={index} data-cursor="paper"
      type="button" aria-haspopup="dialog" aria-expanded={previewed}
      aria-label={[title, readingLabel, action].filter(Boolean).join(" — ")}
      onPointerDown={event => { input.current = event.pointerType; }}
      onKeyDown={event => { if (event.key === "Escape" && previewed) onPreview(null); }}
      onClick={event => {
        tactileFeedback("paper");
        if (event.detail && input.current !== "mouse" && !previewed) show(event.currentTarget);
        else onOpen(article.id, event.currentTarget);
      }}>
      <span className="note-art" aria-hidden="true">
        <span className="note-ruffle">
          <span className="note-fibre note-fibre--ball" />
          <span className="note-fibre note-fibre--loose" />
          <span className="note-fibre note-fibre--crease" />
        </span>
        <span className="note-letter">
          <span className="note-print">
            <strong>{title}</strong>
            <small>{topics}</small>
            <span className="note-line">{article.pullQuote?.[language] ?? article.summary[language]}</span>
            <span className="note-turn">{readingLabel || (zh ? "读下去" : "Read on")}
              <svg viewBox="0 0 32 14" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                <path d="M1 9Q11 10 28 5M22 1Q25 4 30 5L23 12" />
              </svg>
            </span>
          </span>
          <span className="note-curl" />
        </span>
      </span>
    </button>
  );
}
