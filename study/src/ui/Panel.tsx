import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useFocusedRoom } from "../interaction/studyStore";
import { sectionText, useLanguage } from "../i18n";

/** The content surface that slides in once the camera is pushed into an object. */
export function Panel({ children, className = "" }: { children?: ReactNode; className?: string }) {
  const { language, copy } = useLanguage();
  const { focused, focus } = useFocusedRoom();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 720px)").matches);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const sync = () => setMobile(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!mobile || !focused) return;
    const previous = document.activeElement;
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    return () => {
      window.cancelAnimationFrame(frame);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [focused, mobile]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      focus(null);
      return;
    }
    if (!mobile || event.key !== "Tab") return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )).filter((element) => element.getClientRects().length > 0);
    if (!controls.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  if (!focused) return null;

  const section = sectionText(focused, language);
  if (!section) return null;

  return (
    <>
    {mobile && <div className="panel-backdrop" aria-hidden="true" onClick={() => focus(null)} />}
    <aside className={["panel", className].filter(Boolean).join(" ")} key={focused} role="dialog" aria-modal={mobile || undefined} aria-label={section.title} onKeyDown={handleKeyDown}>
      <button ref={closeRef} type="button" className="panel__close" onClick={() => focus(null)} aria-label={copy.closePanel}>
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
    </>
  );
}
