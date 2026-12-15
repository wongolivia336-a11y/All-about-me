import { useLayoutEffect, useRef, type RefObject } from "react";
import type { QuickReadPageId } from "../data/quickRead";

export type IndexSection = "works" | "journal" | "experience" | "education";
type IndexReturn = {
  section: IndexSection;
  offset?: number;
  directory?: boolean;
  directoryIndex?: number;
  directoryOffset?: number;
  directoryField?: string;
  directoryFormat?: string;
  reader?: QuickReadPageId;
  readerTop?: number;
  world?: boolean;
};

export function currentIndexReturn(): IndexReturn | undefined {
  return window.history.state?.indexReturn;
}

// Store a section-relative bookmark on the overlay's own history entry. It
// survives Back / Forward and reload, even if the visitor changes language.
export function captureIndexReturn(section: IndexSection, reader?: QuickReadPageId): IndexReturn {
  const root = document.querySelector<HTMLElement>("main.archive--v9");
  if (!root) return { section, world: true, reader };
  if (reader) {
    const parent: IndexReturn = currentIndexReturn() ?? { section: reader === "work" ? "works" : reader };
    return { ...parent, reader, readerTop: document.querySelector(".quick-read-page")?.scrollTop };
  }
  const top = root.querySelector("#" + section)?.getBoundingClientRect().top;
  const navBottom = root.querySelector(".nav")?.getBoundingClientRect().bottom ?? 0;
  const content = root.querySelector(".v9-index-dialog[open] .v9-index-dialog__content");
  const directory = content?.querySelector<HTMLElement>("[data-directory-field]");
  const button = document.activeElement?.closest("button");
  const row = content && button ? Array.from(content.querySelectorAll("button")).indexOf(button) : -1;
  return {
    section,
    offset: top === undefined ? undefined : top - navBottom,
    directory: Boolean(content),
    directoryField: directory?.dataset.directoryField,
    directoryFormat: directory?.dataset.directoryFormat,
    directoryIndex: row >= 0 ? row : undefined,
    directoryOffset: row >= 0 && button && content
      ? button.getBoundingClientRect().top - content.getBoundingClientRect().top
      : undefined,
  };
}

export function useIndexReturn(rootRef: RefObject<HTMLElement | null>, section?: IndexSection) {
  const last = useRef<IndexReturn | undefined>(undefined);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root?.classList.contains("archive--v9")) return;
    if (section) {
      last.current = currentIndexReturn() ?? { section };
      return;
    }
    const bookmark = last.current;
    if (!bookmark || bookmark.world) return;
    last.current = undefined;
    const target = root.querySelector<HTMLElement>("#" + bookmark.section);
    if (!target) return;
    const restore = () => {
      const navBottom = root.querySelector(".nav")?.getBoundingClientRect().bottom ?? 0;
      root.scrollBy({ top: target.getBoundingClientRect().top - navBottom - (bookmark.offset ?? 0), behavior: "instant" });
    };
    restore();
    // History traversal may apply its native scroll restoration after React.
    const frame = requestAnimationFrame(() => {
      restore();
      if (document.activeElement === document.body && !bookmark.directory && !root.inert) {
        target.querySelector<HTMLElement>(".v9-section-action")?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [rootRef, section]);
}
