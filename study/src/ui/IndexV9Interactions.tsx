import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

export type IndexSectionKind = "works" | "journal" | "experience" | "education";

export function IndexSectionAction({
  kind,
  label,
  onClick,
  buttonRef,
}: {
  kind: IndexSectionKind;
  label: string;
  onClick: () => void;
  buttonRef?: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <button
      className="v9-section-action"
      ref={buttonRef}
      data-kind={kind}
      type="button"
      data-cursor="link"
      aria-label={label}
      aria-haspopup="dialog"
      title={label}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        {kind === "works" && <>
          <rect x="4.5" y="4.5" width="5.2" height="5.2" rx=".8" />
          <rect x="14.3" y="4.5" width="5.2" height="5.2" rx=".8" />
          <rect x="4.5" y="14.3" width="5.2" height="5.2" rx=".8" />
          <rect x="14.3" y="14.3" width="5.2" height="5.2" rx=".8" />
        </>}
        {kind === "journal" && <path d="M7 4.5h7l4 4v11H7zM14 4.8v4h4M10 12h5M10 15h5" />}
        {kind === "experience" && <path d="M8.5 4.5h7M12 4.5v3M6.2 8h11.6v11.5H6.2zM9 11h6M9 14h4" />}
        {kind === "education" && <path d="M4.5 8V5.8h7l2 2.2h6v11H4.5zM4.8 10h14.4" />}
      </svg>
      <span className="sr-only">{label}</span>
    </button>
  );
}

export function IndexFooterClover({ label, children }: { label: string; children: ReactNode }) {
  const [turning, setTurning] = useState(false);
  const [spark, setSpark] = useState(0);
  const resetRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (resetRef.current !== null) window.clearTimeout(resetRef.current);
  }, []);

  const turn = () => {
    setSpark((value) => value + 1);
    setTurning(true);
    if (resetRef.current !== null) window.clearTimeout(resetRef.current);
    resetRef.current = window.setTimeout(() => setTurning(false), 820);
  };

  return (
    <button
      className={`v9-footer-clover${turning ? " is-turning" : ""}`}
      type="button"
      data-cursor="clover"
      style={{ "--footer-turn": `${(spark % 4) * 90}deg` } as CSSProperties}
      aria-label={label}
      title={label}
      onClick={turn}
    >
      <span key={`art-${spark}`} className="v9-footer-clover__art">{children}</span>
      {spark > 0 && <span key={`sparks-${spark}`} className="v9-footer-clover__sparks" aria-hidden="true"><i /><i /><i /><i /></span>}
    </button>
  );
}

export function IndexDialog({
  open,
  eyebrow,
  title,
  closeLabel,
  onClose,
  children,
}: {
  open: boolean;
  eyebrow?: string;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
    return () => { if (dialog.open) dialog.close(); };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="v9-index-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="v9-index-dialog__sheet">
        <header className="v9-index-dialog__header">
          <div>
            {eyebrow && <span className="v9-index-dialog__eyebrow">{eyebrow}</span>}
            <h2 id={titleId}>{title}</h2>
          </div>
          <button className="v9-index-dialog__close" type="button" data-cursor="link" aria-label={closeLabel} title={closeLabel} onClick={onClose}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6.5 6.5 11 11m0-11-11 11" /></svg>
          </button>
        </header>
        <div className="v9-index-dialog__content">{children}</div>
      </section>
    </dialog>
  );
}

const ROOM_GLYPHS = ["·", "01", "+", "0", "×", ":", "1", "✳", "·", "#", "0", "/", "1", "⋆", ":", "01"] as const;

export function RoomEntryTransition({
  origin,
  label,
  onStart,
  onFinish,
}: {
  origin: { x: number; y: number };
  label: string;
  onStart: () => void;
  onFinish: () => void;
}) {
  const [leaving, setLeaving] = useState(false);
  const startRef = useRef(onStart);
  const finishRef = useRef(onFinish);
  startRef.current = onStart;
  finishRef.current = onFinish;

  useEffect(() => {
    let released = false;
    let exitTimer = 0;
    const release = () => {
      if (released) return;
      released = true;
      setLeaving(true);
      exitTimer = window.setTimeout(() => finishRef.current(), 520);
    };
    const ready = () => { if (document.querySelector('.room-reveal-surface[data-reveal-interactive="true"]')) release(); };
    const observer = new MutationObserver(ready);
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-reveal-interactive"] });
    const startTimer = window.setTimeout(() => { startRef.current(); ready(); }, 900);
    const fallbackTimer = window.setTimeout(release, 5000);
    return () => { observer.disconnect(); window.clearTimeout(startTimer); window.clearTimeout(fallbackTimer); window.clearTimeout(exitTimer); };
  }, []);

  return createPortal(
    <div
      className="v9-room-transition"
      data-phase={leaving ? "leaving" : "arriving"}
      style={{ "--door-x": `${origin.x}px`, "--door-y": `${origin.y}px` } as CSSProperties}
      aria-hidden="true"
      onWheel={(event) => event.preventDefault()}
    >
      <span className="v9-room-transition__light" />
      <span className="v9-room-transition__flash" />
      <span className="sr-only">{label}</span>
      <div className="v9-room-transition__glyphs">
        {ROOM_GLYPHS.map((glyph, index) => (
          <i
            key={`${glyph}-${index}`}
            style={{
              "--move-x": `${((index % 4) - 1.5) * 19 + (index % 2 ? 7 : -7)}vw`,
              "--move-y": `${(Math.floor(index / 4) - 1.5) * 16 - 4}vh`,
              "--glyph-delay": `${index * 24}ms`,
            } as CSSProperties}
          >{glyph}</i>
        ))}
      </div>
    </div>,
    document.body,
  );
}
