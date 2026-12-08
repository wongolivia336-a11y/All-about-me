import type { ReactNode } from "react";
import { useFocusedRoom } from "../interaction/studyStore";
import { sectionText, useLanguage } from "../i18n";

/** The content surface that slides in once the camera is pushed into an object. */
export function Panel({ children, className = "" }: { children?: ReactNode; className?: string }) {
  const { language, copy } = useLanguage();
  const { focused, focus } = useFocusedRoom();
  if (!focused) return null;

  const section = sectionText(focused, language);
  if (!section) return null;

  return (
    <aside className={["panel", className].filter(Boolean).join(" ")} key={focused}>
      <button className="panel__close" onClick={() => focus(null)} aria-label={copy.closePanel}>
        ✕
      </button>

      <p className="panel__kicker">{section.kicker}</p>
      <h2 className="panel__title">{section.title}</h2>
      <p className="panel__body">{section.body}</p>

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
      {section.cta && (
        <a className="panel__cta" href={section.cta.href}>
          {section.cta.label}
        </a>
      )}

    </aside>
  );
}
