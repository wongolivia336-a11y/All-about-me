import type { ThemeZoomOrigin } from "../brand/Heartwheel";
import type { ArchiveEntry } from "../data/library";
import { projectText, useLanguage } from "../i18n";
import { ProjectLink } from "./ProjectLink";
import "./FilmTicket.css";

export function FilmTicket({ entry, onOpen }: {
  entry: ArchiveEntry;
  onOpen?: (entry: ArchiveEntry, origin: ThemeZoomOrigin) => void;
}) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const title = projectText(entry, language).title;
  const content = <>
    <span className="film-ticket__art" aria-hidden="true" />
    <span className="film-ticket__title">
      <small>{zh ? "我的动画短片" : "My animated short"}</small>
      <strong>{title}</strong>
    </span>
    <span className="film-ticket__stub">
      <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><path fill="currentColor" d="M1 1 9 6 1 11Z"/></svg>
      <time dateTime="PT2M">02:00</time>
    </span>
  </>;
  return <div className="film-invite">
    {onOpen
      ? <button type="button" className="film-ticket" data-project-entry={entry.id}
          data-project-context="screening" data-cursor="link" onClick={event => {
            event.currentTarget.focus({ preventScroll: true });
            const { left, width, top, height } = event.currentTarget.getBoundingClientRect();
            onOpen(entry, { x: left + width / 2, y: top + height / 2 });
          }}>{content}</button>
      : <ProjectLink className="film-ticket" href={entry.links[0].url} target="_blank" rel="noreferrer">{content}</ProjectLink>}
  </div>;
}
