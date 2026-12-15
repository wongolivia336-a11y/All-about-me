import { useLayoutEffect, useRef, useState } from "react";
import { PageFlip } from "page-flip";
import { useFocusedRoom } from "../interaction/studyStore";
import { useLanguage } from "../i18n";
import { Panel } from "./Panel";

const photoAssets: readonly (string | null)[] = Array.from({ length: 8 }, () => null);

const flipbookSettings = {
  width: 164,
  height: 228,
  size: "stretch" as const,
  minWidth: 144,
  maxWidth: 172,
  minHeight: 208,
  maxHeight: 236,
  startPage: 0,
  drawShadow: true,
  flippingTime: 760,
  usePortrait: true,
  startZIndex: 0,
  autoSize: true,
  maxShadowOpacity: 0.24,
  showCover: true,
  mobileScrollSupport: true,
  clickEventForward: true,
  useMouseEvents: true,
  swipeDistance: 24,
  showPageCorners: true,
  disableFlipByClick: false,
};

/** StPageFlip core mounted directly so each in-room reader cleans itself up on close. */
export function RoomPageFlip() {
  const { copy, language } = useLanguage();
  const { focused } = useFocusedRoom();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const flipRef = useRef<PageFlip | null>(null);
  const [page, setPage] = useState(0);
  const pageCount = photoAssets.length;

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    setPage(0);

    const mount = document.createElement("div");
    mount.className = "room-flip__book";
    const pageElements = photoAssets.map((src, index) => createFlipPage(index, language, src));
    mount.append(...pageElements);
    host.append(mount);

    const instance = new PageFlip(mount, flipbookSettings);
    flipRef.current = instance;
    instance.on("flip", (event) => setPage(Number(event.data)));
    instance.loadFromHTML(pageElements);

    return () => {
      // PageFlip schedules one initial size update 1 ms after load; let that
      // finish before removing the instance, including under StrictMode remounts.
      window.setTimeout(() => {
        instance.off("flip");
        instance.destroy();
        if (flipRef.current === instance) flipRef.current = null;
      }, 5);
    };
  }, [language]);

  if (!focused) return null;

  return (
    <Panel className="panel--wide panel--room-reader" key={focused}>
      <div className="room-flip">
        <div className="room-flip__stage">
          <div ref={hostRef} className="room-flip__host" />
        </div>
        <div className="room-flip__controls">
          <button
            type="button"
            className="room-flip__arrow"
            onClick={() => flipRef.current?.flipPrev()}
            disabled={page === 0}
            aria-label={copy.previousPage}
          >
            ←
          </button>
          <span className="room-flip__count" aria-live="polite">
            {String(page + 1).padStart(2, "0")} <i>/</i> {String(pageCount).padStart(2, "0")}
          </span>
          <button
            type="button"
            className="room-flip__arrow"
            onClick={() => flipRef.current?.flipNext()}
            disabled={page >= pageCount - 1}
            aria-label={copy.nextPage}
          >
            →
          </button>
        </div>
        <p className="room-flip__hint">
          {language === "zh" ? "拖动页角或使用箭头翻页" : "Drag a page corner or use the arrows"}
        </p>
      </div>
    </Panel>
  );
}

function createFlipPage(index: number, language: "en" | "zh", src?: string | null) {
  const number = String(index + 1).padStart(2, "0");
  const page = document.createElement("div");
  page.className = "room-flip-page";

  const article = document.createElement("article");
  article.className = "room-page room-page--photo";
  const well = document.createElement("div");
  well.className = "room-page__photo-well";
  if (src) {
    const image = document.createElement("img");
    image.className = "room-page__image";
    image.src = src;
    image.alt = language === "zh" ? `照片 ${number}` : `Photo ${number}`;
    well.append(image);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "room-page__placeholder";
    appendText(placeholder, "span", "room-page__slot-number", number);
    appendText(placeholder, "span", "", language === "zh" ? "空白页" : "Blank page");
    appendText(placeholder, "small", "", language === "zh" ? "还没贴照片" : "No photograph here yet");
    well.append(placeholder);
  }
  article.append(well);

  const footer = document.createElement("footer");
  footer.className = "room-page__footer";
  appendText(footer, "span", "", (language === "zh" ? "照片 " : "Photo ") + number);
  appendText(footer, "span", "", language === "zh" ? "相册" : "ALBUM");
  article.append(footer);
  page.append(article);
  return page;
}

function appendText(parent: HTMLElement, tagName: "span" | "small", className: string, text: string) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}
