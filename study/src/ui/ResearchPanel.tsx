import { useState } from "react";
import { library, type ArchiveEntry } from "../data/library";
import { projectText, useLanguage } from "../i18n";
import { Panel } from "./Panel";
import { RoomProjectDialog } from "./MacFiles";

const featuredResearchIds = ["qiaopi", "zhenru-temple", "zhang-zao", "gama-qgis", "bioaz-agent-workbench"];
const researchEntries = featuredResearchIds
  .map((id) => library.find((entry) => entry.id === id))
  .filter((entry): entry is ArchiveEntry => Boolean(entry));

export function ResearchPanel() {
  const { language } = useLanguage();
  const isZh = language === "zh";
  const [selected, setSelected] = useState<ArchiveEntry | null>(null);

  return (
    <Panel className="panel--wide panel--research">
      <div className="research-panel">
        <div className="research-panel__meta">
          <span>{isZh ? "作品库 · 研究与系统" : "Project library · research and systems"}</span>
          <span>{String(researchEntries.length).padStart(2, "0")} {isZh ? "个方向" : "threads"}</span>
        </div>
        <div className="research-panel__projects">
          {researchEntries.map((entry, index) => {
            const text = projectText(entry, language);
            const cover = entry.id === "qiaopi" ? entry.detailCover : entry.cover;
            const action = entry.id === "qiaopi"
              ? (isZh ? "查看展板" : "View boards")
              : entry.id === "zhenru-temple" ? (isZh ? "翻阅研究与讲稿" : "Read study & notes")
              : (isZh ? "打开作品" : "View project");
            return (
              <article className={`research-project ${cover ? "" : "research-project--no-cover"}`} key={entry.id}>
                {cover && (
                  <img className="research-project__cover" src={cover} alt="" loading="lazy" />
                )}
                <div className="research-project__body">
                  <div className="research-project__eyebrow">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <span>{text.type}</span>
                    <span>{entry.year}</span>
                  </div>
                  <h3>{text.title}</h3>
                  <p>{text.summary}</p>
                  <ul className="research-project__tags" aria-label={isZh ? "项目标签" : "Project tags"}>
                    {text.tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                  <button
                    type="button"
                    className="research-project__more"
                    aria-haspopup="dialog"
                    aria-label={action + " · " + text.title}
                    onClick={() => setSelected(entry)}
                  >
                    {action}<span aria-hidden="true">↗</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {selected && <RoomProjectDialog entry={selected}
          backLabel={isZh ? "返回白板" : "Back to board"} onBack={() => setSelected(null)} />}
      </div>
    </Panel>
  );
}
