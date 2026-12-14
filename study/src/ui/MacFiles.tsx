import { useEffect, useRef, useState } from "react";
import { ProjectDetail } from "./Archive";
import { projectText, useLanguage } from "../i18n";
import type { ArchiveEntry } from "../data/library";
import { projects, siteCount } from "../data/macSites";

/** Same files as the CRT, readable without zooming a small projected screen. */
export function MacFiles({ paper = false }: { paper?: boolean }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const dialog = useRef<HTMLDialogElement>(null);
  const detail = useRef<HTMLElement>(null);
  const lastFile = useRef<HTMLButtonElement>(null);
  const [entry, setEntry] = useState<ArchiveEntry | null>(null);
  const [live, setLive] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const showSites = (sites: boolean) => {
    if (list.current) list.current.scrollTop = 0;
    setLive(sites);
  };
  const label = zh ? "电脑里的作品" : "Projects on this Mac";

  useEffect(() => {
    if (entry) detail.current?.focus({ preventScroll: true });
    else lastFile.current?.focus({ preventScroll: true });
  }, [entry]);

  return <>
    <button type="button" className="mac-files-open" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <span className="mac-files-open__label">{paper ? (zh ? "打开文件" : "Open files") : (zh ? "作品列表" : "Projects") + " (" + projects.length + ")"} <span className="room-guide__arrow" aria-hidden="true">↗</span></span>
    </button>
    <dialog ref={dialog} className="mac-files" aria-label={label} onClose={() => { setEntry(null); showSites(false); }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        if (entry) { event.preventDefault(); setEntry(null); }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
      <div className="mac-files__list" ref={list} hidden={Boolean(entry)}>
        <header>
          <h2>{label}</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={zh ? "返回电脑" : "Back to Mac"}>×</button>
          <div className="mac-files__views" role="group" aria-label={zh ? "显示内容" : "Show"}>
            <button type="button" aria-pressed={!live} onClick={() => showSites(false)}>{zh ? "作品档案" : "All files"} · {projects.length}</button>
            <button type="button" aria-pressed={live} onClick={() => showSites(true)}>{zh ? "在线预览" : "Live sites"} · {siteCount}</button>
          </div>
        </header>
        {live ? projects.flatMap(({ entry: item, sites }) => {
          const text = projectText(item, language);
          return sites.map(({ url, index }, order) => (
            <a className="mac-files__live" key={url} href={url} target="_blank" rel="noopener noreferrer">
              <img src={item.desktopIcon} width="26" height="26" alt="" />
              <span>{text.title}{order > 0 && " · " + text.links[index]}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ));
        }) : projects.map(({ entry: item }) => (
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
