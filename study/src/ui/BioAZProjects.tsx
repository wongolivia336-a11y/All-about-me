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
      question: "同一项研究，三个工作区",
      context: "最早，每位「数字同事」都有自己的工作区。拿一项药效研究来说，从报价到写报告，再到质量审核，手里还是那一项研究，人已经换了三个地方。",
      decision: "我把原型的入口改成了项目。进了项目再选任务，由系统调用相应的 Agent。中途换个人接手，也知道上一个人把东西留在了哪儿。",
    },
    en: {
      tab: "Workbench",
      question: "One study in three places",
      context: "Each AI assistant originally had a workspace of its own. Take a single efficacy study. By the time you’d prepared a quote, written a report and sent it for review, you’d been to three different places.",
      decision: "I rearranged the prototype around projects. Pick a task within a study and the system calls the right agent. Anyone taking over knows where to look for the work so far.",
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
      question: "报价单上圈出的一行",
      context: "设计药代动力学实验的报价单时，我老在想，假如客户回了一封很短的邮件，只圈出其中一行，商务同事要怎么把这笔钱讲明白。",
      decision: "我把实验参数分组，方便一项项对着费用查。金额由系统按定价规则算，模型负责读参数、解释结果。",
    },
    en: {
      tab: "DMPK quotes",
      question: "One line circled in a quote",
      context: "While working on DMPK quotes, I kept picturing a reply from a client. Just the quote, with one line circled. What would the sales team need to explain that charge?",
      decision: "I grouped the study parameters so the team could check them against each charge. The system applies the pricing rules. The model interprets the inputs and explains the result.",
    },
    links: [{ label: "报价源码", zh: "查看报价源码", en: "View quote source code" }],
  },
  {
    id: "report",
    zh: {
      tab: "肿瘤报告",
      question: "报告还在草稿阶段",
      context: "做肿瘤研究报告的原型时，我有点怕那种从头顺到尾的草稿。原始材料里有一处拿不准，模型也能写出一句很像结论的话。",
      decision: "我把校验放在起草之前。材料上传后，系统先标出风险，再由模型写初稿。专家团队复核这一步，我单独留了出来。",
    },
    en: {
      tab: "Reports",
      question: "Still a draft",
      context: "What worried me about an AI draft of an oncology report was how easy it could be to read. A detail still in doubt in the source material might sound settled by the end of a sentence.",
      decision: "In my prototype the system checks the uploaded material and flags potential problems before the model writes a draft. I kept a separate review step for the experts.",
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
