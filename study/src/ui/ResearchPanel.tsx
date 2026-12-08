import { useState } from "react";
import { library, type ArchiveEntry } from "../data/library";
import { projectText, useLanguage } from "../i18n";
import { Panel } from "./Panel";

const featuredResearchIds = ["qiaopi", "zhang-zao", "gama-qgis", "bioaz-agent-workbench"];
const researchEntries = featuredResearchIds
  .map((id) => library.find((entry) => entry.id === id))
  .filter((entry): entry is ArchiveEntry => Boolean(entry));

export function ResearchPanel() {
  const { language } = useLanguage();
  const isZh = language === "zh";
  const [expanded, setExpanded] = useState<string | null>(null);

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
            const isExpanded = expanded === entry.id;
            return (
              <article className={`research-project ${entry.cover ? "" : "research-project--no-cover"}`} key={entry.id}>
                {entry.cover && (
                  <img className="research-project__cover" src={entry.cover} alt="" loading="lazy" />
                )}
                <div className="research-project__body">
                  <div className="research-project__eyebrow">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <span>{text.type}</span>
                    <span>{entry.year}</span>
                  </div>
                  <h3>{text.title}</h3>
                  <p>{text.summary}</p>
                  <button
                    type="button"
                    className="research-project__more"
                    aria-expanded={isExpanded}
                    onClick={() => setExpanded(isExpanded ? null : entry.id)}
                  >
                    {isExpanded
                      ? (isZh ? "收起标签" : "Hide tags")
                      : (isZh ? "查看线索" : "Show threads")}
                    <span aria-hidden="true">{isExpanded ? "−" : "+"}</span>
                  </button>
                  {isExpanded && (
                    <ul className="research-project__tags" aria-label={isZh ? "项目标签" : "Project tags"}>
                      {text.tags.map((tag) => <li key={tag}>{tag}</li>)}
                    </ul>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <p className="research-panel__note">
          {isZh ? "内容与摘要来自现有项目资料；详情在房间内展开。" : "Titles and summaries come from the project library; details open here in the room."}
        </p>
      </div>
    </Panel>
  );
}
