import { useEffect } from "react";
import { useLanguage } from "../i18n";
import { glassScenes, selectGlassScene, toggleGlass, useGlass } from "../interaction/glass";
import { tactileFeedback } from "../interaction/tactile";
import "./GlassControls.css";

function step(direction: number, current: number) {
  selectGlassScene(current + direction);
  tactileFeedback("tick");
}

/** Keep the pane itself free for drawing. Every scene can also be read without dragging. */
export function GlassControls() {
  const { language } = useLanguage();
  const zh = language === "zh";
  const { scene, clear } = useGlass();
  const chapter = glassScenes[scene];
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey ||
          event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1, scene);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scene]);

  return (
    <section className="glass-controls" aria-label="glassaha">
      <div className="glass-controls__strip">
        <button type="button" data-glass="prev" aria-label={zh ? "上一幕" : "Previous scene"} onClick={() => step(-1, scene)}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3H8v2H6v2H4v2h2v2h2v2h2v-2H8V9H6V7h2V5h2z"/></svg>
        </button>
        <div aria-live="polite" aria-atomic="true" className="glass-controls__title">
          <strong><span>{String(scene + 1).padStart(2,"0")}</span>{chapter[language]}</strong>
          <small>{clear ? chapter.line[language] : zh ? "拖动擦窗，按住能擦得更开。" : "Drag to wipe. Hold for a wider sweep."}</small>
        </div>
        <button type="button" data-glass="next" aria-label={zh ? "下一幕" : "Next scene"} onClick={() => step(1, scene)}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3h2v2h2v2h2v2h-2v2H8v2H6v-2h2V9h2V7H8V5H6z"/></svg>
        </button>
      </div>
      <button type="button" className="glass-controls__clear" data-glass="clear" data-clear={clear} onClick={() => { toggleGlass(); tactileFeedback("paper"); }}>
        <svg viewBox="0 0 20 18" aria-hidden="true">
          <path d={clear
            ? "M2 4h9v2H2zm11 0h4v2h-4zM5 8h14v2H5zm-4 4h5v2H1zm7 0h8v2H8z"
            : "M6 2h8v2H6zM4 4h2v2H4zm10 0h2v2h-2zM2 6h2v2H2zm14 0h2v2h-2zM0 8h2v2H0zm18 0h2v2h-2zM2 10h2v2H2zm14 0h2v2h-2zM4 12h2v2H4zm10 0h2v2h-2zM6 14h8v2H6zM8 6h4v2h2v3h-2v1H8v-1H6V8h2z"}/>
        </svg>
        {clear ? (zh ? "重新起雾" : "Mist over") : (zh ? "擦亮整窗" : "Clear glass")}
      </button>
    </section>
  );
}
