import { ProjectLink } from "./ProjectLink";
import { useId } from "react";
import { library } from "../data/library";
import { tactileFeedback } from "../interaction/tactile";
import "./BioAZProjects.css";

const workbench = library.find(entry => entry.id === "bioaz-agent-workbench");
const cases = [
  {
    id: "workbench",
    zh: {
      tab: "工作台",
      question: "同一个项目，为什么要进三个工作区？",
      context: "原型最早按「数字同事」分工作区。做报价去一处，写报告去另一处，到了审核，又要换一次。可这三件事，明明都在做同一项研究。",
      decision: "我把入口改成了项目。点进项目，才选要做的任务，再由任务调用相应的 Agent。换个人接手，研究的来龙去脉还在原处。",
    },
    en: {
      tab: "Workbench",
      question: "One study. Why three workspaces?",
      context: "Each AI assistant had its own workspace. Quoting, writing a report and reviewing it meant moving between three places, even for the same study.",
      decision: "I made the project the starting point. You pick a task inside it, and the task calls the right agent. The next person can pick up the same study where you left it.",
    },
    links: [
      { label: "打开原型", zh: "工作台原型", en: "Open prototype" },
      { label: "GitHub", zh: "工作台源码", en: "Source code" },
    ],
  },
  {
    id: "dmpk",
    zh: {
      tab: "DMPK 报价",
      question: "这一行，怎么算出来的？",
      context: "做药代动力学实验报价时，我试着站在商务同事这边想。客户指着报价单上某一行问起，我能说清这个数的来历吗？",
      decision: "我把实验参数分组展开，让每项费用都能对照依据。模型帮忙读懂参数、解释结果，金额按后台配置的定价规则计算。",
    },
    en: {
      tab: "DMPK quotes",
      question: "Where did this number come from?",
      context: "I pictured a client pointing to a single line in a DMPK quote. Could the person who sent it explain exactly how they arrived at that price?",
      decision: "I grouped the study parameters so the sales team could check each charge. Pricing rules do the arithmetic. The model helps interpret the inputs and explain the result.",
    },
    links: [{ label: "报价源码", zh: "查看报价源码", en: "View quote source code" }],
  },
  {
    id: "report",
    zh: {
      tab: "肿瘤报告",
      question: "读得顺，就算核过了吗？",
      context: "一份肿瘤研究报告写得越流畅，我越担心，读到一半，人已经跟着点了头。那些原本该停下来问一句的地方呢？",
      decision: "在原型里，上传材料后先校验、标出风险，再让模型起草。草稿交到专家团队手上，复核是单独的一步。",
    },
    en: {
      tab: "Reports",
      question: "It reads well. Did I check it?",
      context: "The more smoothly an oncology report reads, the easier it is to nod along. What happens to the parts that should have made someone pause?",
      decision: "In the prototype, uploaded material goes through validation and risk flagging before AI drafts a report. The draft then goes to a team of experts for a separate review.",
    },
    links: [
      { label: "报告原型", zh: "打开肿瘤报告原型", en: "Open report prototype" },
      { label: "报告源码", zh: "查看报告源码", en: "View report code" },
    ],
  },
] as const;

export type BioAZProjectId = typeof cases[number]["id"];

export function BioAZProjects({ language, project, onSelect }: {
  language: "zh" | "en";
  project: BioAZProjectId;
  onSelect: (id: BioAZProjectId) => void;
}) {
  const group = useId();
  const active = cases.find(item => item.id === project) ?? cases[0];
  const note = active[language];
  const select = (id: BioAZProjectId) => {
    if (id === active.id) return;
    onSelect(id);
    tactileFeedback("tick");
  };
  return (
    <div className="bioaz-projects">
      <div className="bioaz-projects__tabs" role="tablist" aria-label={language === "zh" ? "BioAZ 实习项目" : "Projects at BioAZ"}>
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
              document.getElementById(group + next.id)?.focus({ preventScroll: true });
            }}>
            {item[language].tab}
          </button>
        ))}
      </div>
      <article className="bioaz-projects__note" role="tabpanel" id={group + "-panel"}
        aria-labelledby={group + active.id} tabIndex={0} data-case={active.id}>
        <h2>{note.question}</h2>
        <p>{note.context}</p>
        <p>{note.decision}</p>
        <div className="bioaz-projects__links">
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
