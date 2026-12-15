import { useLayoutEffect, useRef, useState } from "react";
import { PageFlip } from "page-flip";
import { useFocusedRoom } from "../interaction/studyStore";
import { useLanguage } from "../i18n";
import { Panel } from "./Panel";

type FlipbookKind = "photography" | "sketchbook";
const photoAssets: readonly (string | null)[] = Array.from({ length: 8 }, () => null);
const sketchAssets: readonly (string | null)[] = Array.from({ length: 8 }, () => null);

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
export function RoomPageFlip({ kind }: { kind: FlipbookKind }) {
  const { copy, language } = useLanguage();
  const { focused } = useFocusedRoom();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const flipRef = useRef<PageFlip | null>(null);
  const [page, setPage] = useState(0);
  const isPhoto = kind === "photography";
  const pageCount = isPhoto ? photoAssets.length : sketchAssets.length + 1;

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    setPage(0);

    const mount = document.createElement("div");
    mount.className = "room-flip__book";
    const pageElements = Array.from({ length: pageCount }, (_, index) => {
      const src = isPhoto ? photoAssets[index] : (index === 0 ? null : sketchAssets[index - 1]);
      return createFlipPage(kind, index, language, src);
    });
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
  }, [isPhoto, kind, language, pageCount]);

  if (!focused) return null;

  return (
    <Panel className="panel--wide panel--room-reader" key={`${focused}-${kind}`}>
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

function createFlipPage(kind: FlipbookKind, index: number, language: "en" | "zh", src?: string | null) {
  const isPhoto = kind === "photography";
  const isCover = !isPhoto && index === 0;
  const number = String(isPhoto ? index + 1 : index).padStart(2, "0");
  const page = document.createElement("div");
  page.className = "room-flip-page";

  const article = document.createElement("article");
  article.className = `room-page ${isPhoto ? "room-page--photo" : `room-page--sketch ${isCover ? "room-page--cover" : ""}`}`;

  if (isPhoto) {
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
      appendText(placeholder, "span", "", language === "zh" ? "照片位置" : "Photo slot");
      appendText(placeholder, "small", "", language === "zh" ? "等待你的照片" : "Waiting for your image");
      well.append(placeholder);
    }
    article.append(well);
  } else if (isCover) {
    const cover = document.createElement("div");
    cover.className = "room-page__cover";
    const mark = appendText(cover, "span", "room-page__cover-mark", "✳");
    mark.setAttribute("aria-hidden", "true");
    appendText(cover, "span", "", language === "zh" ? "速写与研究" : "Sketches & Studies");
    appendText(cover, "small", "", language === "zh" ? "个人手稿" : "Personal notebook");
    article.append(cover);
  } else if (src) {
    const image = document.createElement("img");
    image.className = "room-page__image room-page__image--sketch";
    image.src = src;
    image.alt = language === "zh" ? `手稿 ${number}` : `Sketch ${number}`;
    article.append(image);
  } else {
    const slot = document.createElement("div");
    slot.className = "room-page__sketch-slot";
    appendText(slot, "span", "", language === "zh" ? "手稿位置" : "Sketch slot");
    appendText(slot, "small", "", language === "zh" ? "等待扫描件" : "Waiting for a scan");
    article.append(slot);
  }

  const footer = document.createElement("footer");
  footer.className = "room-page__footer";
  appendText(footer, "span", "", isCover
    ? (language === "zh" ? "速写本" : "NOTEBOOK")
    : (language === "zh" ? `${isPhoto ? "照片" : "手稿"} ${number}` : `${isPhoto ? "Photo" : "Sketch"} ${number}`));
  appendText(footer, "span", "", isPhoto ? (language === "zh" ? "相册" : "ALBUM") : (isCover ? (language === "zh" ? "封面" : "COVER") : number));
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
