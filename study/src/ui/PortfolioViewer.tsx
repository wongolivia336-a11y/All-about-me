import { useCallback, useEffect, useRef, useState } from "react";
import { focus } from "../interaction/studyStore";
import { useLanguage } from "../i18n";
import { LanguageSwitch } from "./LanguageSwitch";
import { useRoomDialog } from "./useRoomDialog";

interface Page {
  index: number;
  image: string;
  thumb: string;
  width: number;
  height: number;
  aspect: number;
  text: string;
}

/**
 * The portfolio spreads, served as images.
 *
 * The source PDF is ~400MB — its photographs are stored as raw FlateDecode
 * RGB — so it is never shipped to the browser. A build step rasterises the 20
 * spreads to WebP and rebuilds a light PDF for download.
 */
export function PortfolioViewer() {
  const { copy, language } = useLanguage();
  const [pages, setPages] = useState<Page[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const { closeRef, onKeyDown } = useRoomDialog("portfolio", true, () => focus(null));

  useEffect(() => {
    let alive = true;
    fetch("/portfolio/manifest.json")
      .then((r) => {
        if (!r.ok) throw new Error(`manifest ${r.status}`);
        return r.json();
      })
      .then((data) => alive && setPages(data.pages))
      .catch((e) => alive && setError(String(e)));
    return () => {
      alive = false;
    };
  }, []);

  const total = pages?.length ?? 0;

  const go = useCallback(
    (delta: number) => {
      setCurrent((c) => Math.min(Math.max(c + delta, 0), Math.max(total - 1, 0)));
    },
    [total],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") go(1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // keep the active thumbnail in view
  useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector<HTMLElement>('[data-active="true"]');
    active?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", inline: "center", block: "nearest" });
  }, [current]);

  const page = pages?.[current];

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={copy.portfolioTitle} onKeyDown={onKeyDown}>
      <header className="viewer__bar">
        <div className="viewer__identity">
          <p className="viewer__kicker">{copy.portfolioKicker}</p>
          <h2 className="viewer__title">{copy.portfolioTitle}</h2>
        </div>
        <div className="viewer__tools">
          <LanguageSwitch />
          <a className="viewer__download" href="/portfolio/portfolio.pdf" download>
            {language === "zh" ? "下载 PDF ↗" : "Download PDF ↗"}
          </a>
          <button ref={closeRef} type="button" className="viewer__close" onClick={() => focus(null)} aria-label={copy.closePanel} title={copy.closePanel}>
            {language === "zh" ? "← 返回房间" : "← Back to room"}
          </button>
        </div>
      </header>

      <div className="viewer__stage">
        {error && <p className="viewer__msg">{copy.portfolioLoadError} {error}</p>}
        {!pages && !error && <p className="viewer__msg">{copy.portfolioLoading}</p>}

        {page && (
          <>
            <button
              className="viewer__nav viewer__nav--prev"
              onClick={() => go(-1)}
              disabled={current === 0}
              aria-label={copy.previousPage}
            >
              ‹
            </button>

            <img
              key={page.index}
              className="viewer__spread"
              src={page.image}
              width={page.width}
              height={page.height}
              alt={language === "zh" ? `作品集第 ${page.index} 页` : `Portfolio spread ${page.index}`}
              decoding="async"
            />

            <button
              className="viewer__nav viewer__nav--next"
              onClick={() => go(1)}
              disabled={current >= total - 1}
              aria-label={copy.nextPage}
            >
              ›
            </button>
          </>
        )}

        {/* warm the neighbours so paging does not flash */}
        {pages
          ?.slice(Math.max(0, current - 1), current + 3)
          .map((p) => (
            <link key={p.index} rel="preload" as="image" href={p.image} />
          ))}
      </div>

      {pages && (
        <footer className="viewer__foot">
          <span className="viewer__count">
            {current + 1} / {total}
          </span>
          <div className="viewer__strip" ref={stripRef}>
            {pages.map((p, i) => (
              <button
                key={p.index}
                data-active={i === current}
                onClick={() => setCurrent(i)}
                aria-label={`${copy.jumpToPage}${p.index}${copy.jumpPageSuffix}`}
              >
                <img src={p.thumb} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </footer>
      )}
    </div>
  );
}
