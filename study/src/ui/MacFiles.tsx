import { useEffect, useRef, useState } from "react";
import { ProjectDetail } from "./Archive";
import { projectText, useLanguage } from "../i18n";
import { allProjectEntries, type ArchiveEntry } from "../data/library";

/** Same files as the CRT, readable without zooming a small projected screen. */
export function MacFiles({ paper = false }: { paper?: boolean }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const dialog = useRef<HTMLDialogElement>(null);
  const detail = useRef<HTMLElement>(null);
  const lastFile = useRef<HTMLButtonElement>(null);
  const [entry, setEntry] = useState<ArchiveEntry | null>(null);
  const label = zh ? "电脑里的作品" : "Projects on this Mac";

  useEffect(() => {
    if (entry) detail.current?.focus({ preventScroll: true });
    else lastFile.current?.focus({ preventScroll: true });
  }, [entry]);

  return <>
    <button type="button" className="mac-files-open" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <span className="mac-files-open__label">{paper ? (zh ? "打开文件" : "Open files") : (zh ? "作品列表" : "Projects") + " (" + allProjectEntries.length + ")"} <span className="room-guide__arrow" aria-hidden="true">↗</span></span>
    </button>
    <dialog ref={dialog} className="mac-files" aria-label={label} onClose={() => setEntry(null)}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        if (entry) { event.preventDefault(); setEntry(null); }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
      <div className="mac-files__list" hidden={Boolean(entry)}>
        <header>
          <h2>{label}</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={zh ? "返回电脑" : "Back to Mac"}>×</button>
        </header>
        {allProjectEntries.map((item) => (
          <button key={item.id} type="button" data-mac-file={item.id} onClick={(event) => {
            lastFile.current = event.currentTarget;
            setEntry(item);
          }}>
            <img src={item.desktopIcon} width="26" height="26" alt="" />
            <span>{projectText(item, language).title}</span>
            <span aria-hidden="true">↗</span>
          </button>
        ))}
      </div>
      {entry && <div className="v9-detail-layer">
        <ProjectDetail entry={entry} detailRef={detail} transition="entered" origin={{ x: 0, y: 0 }}
          backLabel={zh ? "返回作品列表" : "Back to files"} onBack={() => setEntry(null)} />
      </div>}
    </dialog>
  </>;
}
