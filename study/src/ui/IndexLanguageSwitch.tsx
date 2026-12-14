import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { createPortal, flushSync } from "react-dom";
import { HEART_PETAL } from "../data/heartPalette";
import { useLanguage, type Language } from "../i18n";
import { tactileFeedback } from "../interaction/tactile";
import { LanguageSwitch } from "./LanguageSwitch";
import "./IndexLanguageSwitch.css";

// English and Chinese wrap differently. Keep the current chapter at the
// same screen position, including the exact shot of the long sticky section.
function rememberPlace(root: HTMLElement | null) {
  if (!root) return;
  const end = root.scrollHeight - root.clientHeight - root.scrollTop < 1;
  const line = root.getBoundingClientRect().top + root.clientHeight * .36;
  const chapters = root.querySelectorAll<HTMLElement>(".v9-page > section[id], .v9-page > footer[id], .v9-page .record[id]");
  const chapter = Array.from(chapters).reverse().find(el => el.getBoundingClientRect().top <= line);
  const before = chapter?.getBoundingClientRect().top;
  return () => {
    if (end) root.scrollTo({ top: root.scrollHeight, behavior: "instant" });
    else if (chapter && before !== undefined) {
      const shift = chapter.getBoundingClientRect().top - before;
      if (Math.abs(shift) >= .5) root.scrollBy({ top: shift, behavior: "instant" });
    }
  };
}

function PaintRoller() {
  return <div className="language-roller" style={{ "--roller-ink": "linear-gradient(90deg," + HEART_PETAL.join(",") + ")" } as CSSProperties}>
    <span className="language-roller__trail" />
    <svg className="language-roller__wire" viewBox="0 0 1000 390" preserveAspectRatio="none" fill="none">
      {[["#686358", ".14em"], ["#d2cbbc", ".093em"], ["#fffaf0", ".034em"]].map(([stroke, width]) =>
        <path key={stroke} d="M500 168V194Q500 209 519 210L964 233Q989 234 989 258V298Q989 324 968 324H932"
          vectorEffect="non-scaling-stroke" stroke={stroke} strokeWidth={width} />)}
    </svg>
    <svg className="language-roller__grip" viewBox="0 0 44 128">
      <defs>
        <linearGradient id="roller-maple">
          <stop stopColor="#975931"/><stop offset=".16" stopColor="#cd945b"/><stop offset=".32" stopColor="#f7d495"/>
          <stop offset=".56" stopColor="#e8b77a"/><stop offset=".88" stopColor="#ad6b41"/><stop offset="1" stopColor="#8f5127"/>
        </linearGradient>
      </defs>
      <path d="M3 22C0 -4 44 -6 41 22L36 75Q35 84 40 95Q42 104 34 107H10Q2 104 4 95Q9 84 8 75Z"
        stroke="#845c3c" strokeWidth="1.7" fill="url(#roller-maple)"/>
      <path d="M12 34Q19 46 13 77M33 14Q36 31 30 61M13 83L11 96" fill="none" stroke="#9c5528" opacity=".32"/>
      <path d="M8 21Q8 8 19 7M9 28Q11 52 12 63" fill="none" strokeLinecap="round" strokeWidth="2.5" stroke="#fff0c3"/>
      <circle cx="22" cy="18" r="5" fill="#fff8e6" stroke="#925736" strokeWidth="2"/>
      <rect x="8" y="104" width="28" height="20" rx="4" stroke="#746b5f" fill="url(#ink-band)"/>
      <path d="M10 108H34M10 119H34" stroke="#766958" opacity=".8"/>
    </svg>
    <span className="language-roller__sleeve" />
  </div>;
}

type Stroke = "waiting" | "rolling" | "paper";

export function IndexLanguageSwitch({ rootRef, reduced }: { rootRef: RefObject<HTMLElement | null>; reduced: boolean }) {
  const { setLanguage } = useLanguage();
  const [stroke, setStroke] = useState<Stroke | null>(null);
  const pending = useRef<{ apply: () => void; finish: () => void; cancel: () => void } | null>(null);
  useEffect(() => () => pending.current?.cancel(), []);
  useEffect(() => { if (reduced) pending.current?.finish(); }, [reduced]);

  const paint = (next: Language) => {
    if (pending.current) return;
    const change = (showRoller: boolean) => {
      const restore = rememberPlace(rootRef.current);
      flushSync(() => {
        if (showRoller) setStroke("rolling");
        setLanguage(next);
      });
      restore?.();
    };
    if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      change(false);
      return;
    }
    tactileFeedback("paper");
    let transition: ViewTransition | undefined;
    let applied = false;
    const cancel = () => {
      clearTimeout(safety);
      transition?.skipTransition();
      pending.current = null;
    };
    const finish = () => {
      if (pending.current?.finish !== finish) return;
      cancel();
      if (!applied) setLanguage(next);
      setStroke(null);
    };
    const apply = () => {
      if (applied || pending.current?.finish !== finish) return;
      applied = true;
      change(Boolean(transition));
    };

    // Also release the input guard if animations are interrupted or disabled.
    const safety = window.setTimeout(finish, 1100);
    pending.current = { apply, finish, cancel };
    if (document.startViewTransition) {
      setStroke("waiting");
      transition = document.startViewTransition(apply);
      // Remove the captured tool before the live DOM gets its first paint.
      const release = () => flushSync(finish);
      transition.finished.then(release, release);
    } else {
      setStroke("paper");
    }
  };

  return <>
    <LanguageSwitch mode="toggle" className="v9-language" onLanguageChange={paint} />
    {stroke && createPortal(
      <div className="v9-language-wipe" data-pass={stroke} aria-hidden="true"
        onPointerDown={event => event.preventDefault()}
        onAnimationEnd={event => {
          if (event.animationName === "roller-pass") pending.current?.apply();
          if (event.animationName === "roller-dry") pending.current?.finish();
        }}>
        {stroke !== "waiting" && <PaintRoller />}
      </div>, document.body,
    )}
  </>;
}
