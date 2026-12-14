import type { ReactNode } from "react";
import { useCompactRoom } from "../interaction/useCompactRoom";
import { useFocusedRoom } from "../interaction/studyStore";
import { hotspotText, sectionText, useLanguage } from "../i18n";
import { hotspotById } from "../data/hotspots";
import { useRoomDialog } from "./useRoomDialog";

/** One room surface for generic sections and the phone, music and film panels. */
export function RoomSheet({ children, className = "", kicker, title, description }: {
  children?: ReactNode;
  className?: string;
  kicker: string;
  title: string;
  description?: string;
}) {
  const { copy } = useLanguage();
  const { focused, focus } = useFocusedRoom();
  const compact = useCompactRoom();
  const { closeRef, onKeyDown } = useRoomDialog(focused, compact, () => focus(null));
  if (!focused) return null;

  return (
    <>
      {compact && <div className="panel-backdrop" aria-hidden="true" onClick={() => focus(null)} />}
      <aside className={["panel", className].filter(Boolean).join(" ")} key={focused} data-room-object={focused} role="dialog" aria-modal={compact || undefined} aria-label={title} onKeyDown={onKeyDown}>
        <div className="panel__heading">
          <button ref={closeRef} type="button" className="panel__close" onClick={() => focus(null)} aria-label={copy.closePanel}>
            ✕
          </button>
          <p className="panel__kicker">{kicker}</p>
          <h2 className="panel__title">{title}</h2>
          {description && <p className="panel__body">{description}</p>}
        </div>
        {children}
      </aside>
    </>
  );
}

/** The content surface that slides in once the camera is pushed into an object. */
export function Panel({ children, className = "" }: { children?: ReactNode; className?: string }) {
  const { language } = useLanguage();
  const { focused } = useFocusedRoom();
  if (!focused) return null;
  const section = sectionText(focused, language);
  if (!section) return null;

  return (
    <RoomSheet className={className} kicker={section.kicker ?? ""} title={section.title ?? hotspotText(focused, language, hotspotById(focused)).label} description={section.body}>
      {children}
      {section.items && (
        <ul className="panel__list">
          {section.items.map((item) => (
            <li key={item.title}>
              <span className="panel__item-title">{item.title}</span>
              <span className="panel__item-meta">{item.meta}</span>
            </li>
          ))}
        </ul>
      )}
      {section.cta && <a className="panel__cta" href={section.cta.href}>{section.cta.label}</a>}
    </RoomSheet>
  );
}
