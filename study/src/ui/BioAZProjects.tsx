import { ProjectLink } from "./ProjectLink";
import { useId } from "react";
import { library, type ArchiveEntry } from "../data/library";
import { tactileFeedback } from "../interaction/tactile";
import { cases, type BioAZProjectId } from "./bioazCases";
import "./BioAZProjects.css";

export type { BioAZProjectId } from "./bioazCases";

const workbench = library.find(entry => entry.id === "bioaz-agent-workbench");

function LibraryPath({ zh }: { zh: boolean }) {
  const steps = [
    { title: zh ? "筛选图书" : "Select books", path: "M4 26h26M6 23V6h5v17zM14 23V4h5v19zM9 9v4M16 18v1M20 8l5-1 4 15-5 1z" },
    { title: zh ? "定位章节" : "Find chapters", path: "M16 8Q9 4 3 7v17q6-3 13 1 7-4 13-1V7q-6-3-13 1v17M6 11h6m-6 4h5m-5 4h6m7-8h7m-7 4h5m-5 4h7" },
    { title: zh ? "jev 逐页评分" : "jev ranks pages", path: "M4 24V6h15v6M7 10h8m-8 4h6m-6 4h4M11 6V3h12v8M15 21h2v4h-2zm5-3h2v7h-2zm5-4h2v11h-2z" },
    { title: zh ? "精读高分页" : "Read top pages", path: "M6 26V4h15l5 5v6M20 4v6h6M9 13h10m-10 4h5m-5 4h4M16 21a5 5 0 1 1 10 0 5 5 0 1 1-10 0m9 4 4 4" },
  ];
  return (
    <ol className="bioaz-path" aria-label={zh ? "知识库检索流程" : "Knowledge retrieval"}>
      {steps.map(({ title, path }) => (
        <li key={title}>
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.55" aria-hidden="true"><path d={path} /></svg>
          {title}
        </li>
      ))}
    </ol>
  );
}

export function BioAZProjects({ language, project, onSelect, onOpen }: {
  language: "zh" | "en";
  project: BioAZProjectId;
  onSelect: (id: BioAZProjectId) => void;
  onOpen: (entry: ArchiveEntry, origin: { x: number; y: number }) => void;
}) {
  const group = useId();
  const zh = language === "zh";
  const active = cases.find(item => item.id === project) ?? cases[0];
  const note = active[language];
  const select = (id: BioAZProjectId) => {
    if (id === active.id) return;
    onSelect(id);
    tactileFeedback("tick");
  };
  return (
    <div className="bioaz-projects">
      <div className="bioaz-projects__tabs" role="tablist" aria-label={zh ? "BioAZ 实习项目" : "Projects at BioAZ"}>
        {cases.map((item, index) => (
          <button key={item.id} type="button" role="tab" id={group + item.id} data-case={item.id}
            aria-selected={item === active} aria-controls={group + "-panel"} tabIndex={item === active ? 0 : -1}
            onClick={() => select(item.id)}
            onKeyDown={event => {
              const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: cases.length - 1 };
              const destination = keys[event.key];
              if (destination === undefined) return;
              event.preventDefault();
              const next = cases[(destination + cases.length) % cases.length];
              select(next.id);
              document.getElementById(group + next.id)?.focus();
            }}>
            {item[language].tab}
          </button>
        ))}
      </div>
      <article className="bioaz-projects__note" role="tabpanel" id={group + "-panel"}
        aria-labelledby={group + active.id} tabIndex={0} data-case={active.id}>
        <h2>{note.question}</h2>
        <p>{note.context}</p>
        {active.id === "knowledge" && <LibraryPath zh={zh} />}
        <p>{note.decision}</p>
        <div className="bioaz-projects__links">
            {workbench && <button type="button" className="bioaz-read-case"
              data-project-entry={workbench.id} data-project-context="quick-read"
              onClick={event => {
                event.currentTarget.focus({ preventScroll: true });
                const rect = event.currentTarget.getBoundingClientRect();
                onOpen(workbench, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
              }}>
              {zh ? "阅读完整案例" : "Read the case study"} <span aria-hidden="true">→</span>
            </button>}
            {active.links.map(link => {
              const url = workbench?.links.find(item => item.label === link.label)?.url;
              return url && (
                <ProjectLink key={link.label} href={url} target="_blank" rel="noopener noreferrer">
                  {link[language]} <span aria-hidden="true">↗</span>
                </ProjectLink>
              );
            })}
        </div>
      </article>
    </div>
  );
}
