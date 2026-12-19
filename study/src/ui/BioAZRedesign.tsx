import { useState } from "react";
import { tactileFeedback } from "../interaction/tactile";

const media = "/portfolio/bioaz-case/v2/";
export const bioazPdf = media + "BioAZ-Wang-Xinrui.pdf";
type Locale = { zh: boolean };
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function jumpTo(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.focus({ preventScroll: true });
  section.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}

export function CaseOpening({ zh }: Locale) {
  return (
    <>
      <div className="az-cover-title">
        <h2 id="project-detail-title">BioAZ <span>Agent Workbench</span></h2>
        <div>
          <h3>{zh ? <><span>点下「确认」以后，</span><wbr /><span>发生了什么？</span></> : "What did I just confirm?"}</h3>
          <p>{zh ? "报价时，我能撤回暂存的参数。写报告时，一旦确认最后一条风险，系统就开始生成草稿。" : "In a quote, I could still undo staged changes. In a report, accepting the last risk started a draft."}</p>
        </div>
      </div>
      <nav className="az-jumps" aria-label={zh ? "案例直达" : "Explore the case"}>
        <button type="button" onClick={() => jumpTo("bioaz-dmpk")}>{zh ? "DMPK 报价" : "DMPK quotes"} <span aria-hidden="true">↓</span></button>
        <button type="button" onClick={() => jumpTo("bioaz-report")}>{zh ? "肿瘤报告" : "Oncology reports"} <span aria-hidden="true">↓</span></button>
        <button type="button" onClick={() => jumpTo("bioaz-workbench")}>{zh ? "实习记录" : "Internship notes"} <span aria-hidden="true">↓</span></button>
      </nav>
    </>
  );
}

function Workbench({ zh }: Locale) {
  return (
    <>
      <a className="az-stage" href={media + "priced.png"} target="_blank" rel="noopener noreferrer"
        aria-label={zh ? "在新标签页查看完整的工作台报价界面" : "Open the full quote workspace in a new tab"}>
        <img className="az-stage__screen" src={media + "priced.png"} alt={zh ? "项目、委托对话与报价明细并排" : "The project, client request and quote details side by side"} width="2880" height="1920"/>
        <span className="az-stage__line" />
        <span className="az-stage__zoom"><img src={media + "priced.png"} width="2880" height="1920" alt="" /></span>
        <span className="az-stage__open">{zh ? "看全图" : "Full screen"} ↗</span>
      </a>
      <div className="az-credit">
        <strong>{zh ? "实习后个人重构" : "Independent redesign"} <span> / V2</span></strong>
        <p>{zh ? "在 BioAZ 实习时，我和产品、研发一起梳理医药研发外包企业的工作流，参与工作台、报价和报告助手的设计。客户项目由团队交付。下面是我在实习后用脱敏原型做的两次交互走查，金额与报告均为演示数据。"
          : "At BioAZ I worked with product and engineering on AI tools for contract research teams. We delivered the client projects together. After my internship I revisited two decisions in an anonymized prototype. The prices and reports here are examples."}</p>
      </div>
    </>
  );
}

// The two lines have identical unit prices at the start. Other items stay fixed.
// Amounts are integer cents, from the built-in quote shown in the case study.
const sample = { standard: 1846, override: 2100, units: 2, housing: 3234 };
function QuoteExample({ zh }: Locale) {
  const [changed, change] = useState(false);
  const first = changed ? sample.override : sample.standard;
  const difference = (first - sample.standard) * sample.units;
  const amount = (cents: number) => usd.format(cents / 100);
  const sections = [
    { title: zh ? "检测" : "Testing", cents: 92308 + 83070 },
    { title: zh ? "报告与交付" : "Delivery", cents: 46154 },
    { title: zh ? "实验" : "Study", cents: 24000 },
    { title: zh ? "动物" : "Animals", cents: (first + sample.standard) * sample.units + 2 * sample.housing },
  ];
  const total = sections.reduce((sum, section) => sum + section.cents, 0);
  return (
    <div className="az-ledger">
      <div className="az-ledger__caption">
        <span>{zh ? "使用费 · 选取 8 笔中的 2 笔" : "Usage fees · 2 of 8 lines"}</span>
        <span>USD</span>
      </div>
      {[first, sample.standard].map((price, i) => (
        <div key={i} className="az-charge" data-changed={changed && i === 0}>
          <div><b>{zh ? "SD 大鼠使用费" : "SD rat use"}</b>
            <small>{zh ? "第 " + (i + 1) + " 组" : "Group " + (i + 1)} · {sample.units} × {amount(price)}</small>
          </div>
          <strong>{amount(price * sample.units)}</strong>
        </div>
      ))}
      <div className="az-sum" role="status" aria-atomic="true">
        <span>{zh ? "整单合计" : "Quote total"}</span>
        <span>{difference > 0 && <small>+{amount(difference)}</small>} <strong>{amount(total)}</strong></span>
      </div>
      <button type="button" className="az-try" onClick={() => { change(!changed); tactileFeedback("tick"); }}>
        {changed
          ? zh ? "恢复原价" : "Restore original price"
          : zh ? "试把第 1 组单价改成 $21" : "Try $21 per unit for group 1"}
        <span aria-hidden="true">{changed ? "↶" : "→"}</span>
      </button>
      <details className="az-distribution">
        <summary>{zh ? "查看整单费用构成" : "See the full cost breakdown"}</summary>
        <div className="az-distribution__bar" aria-hidden="true">
          {sections.map(item => <i key={item.title} style={{flexGrow:item.cents}} />)}
        </div>
        <dl>
          {sections.map(item => <div key={item.title}>
            <dt><i />{item.title}</dt>
            <dd>{amount(item.cents)}</dd>
            <dd>{(100 * item.cents / total).toFixed(1)}%</dd>
          </div>)}
        </dl>
        <small>{zh ? "动物费用还含两笔饲养费，每笔 $32.34。" : "Animal costs include two housing fees of $32.34 each."}</small>
      </details>
    </div>
  );
}

function Pricing({ zh }: Locale) {
  return (
    <section className="az-feature az-pricing" id="bioaz-dmpk" tabIndex={-1}>
      <div className="az-copy">
        <span className="az-label">01 / {zh ? "DMPK 报价" : "DMPK quotation"}</span>
        <h3>{zh ? "两笔 $36.92，算重了吗？" : "Did we charge $36.92 twice?"}</h3>
        <p>{zh ? "我先拿委托文档做了一次走查。点完「全部确认」，11 个字段仍在输入区等我发送。我把第一步改为「暂存」，保留撤回的机会，最后再明确写出「提交 11 项」。" : "I tried importing a request. After “Confirm all”, 11 fields were still waiting to be sent. I renamed that step “Stage all”, kept the option to undo, and put the count on “Submit 11”."}</p>
        <a className="az-text-link" href={media + "queue.png"} target="_blank" rel="noopener noreferrer">{zh ? "查看这 11 项的暂存状态" : "See all 11 staged fields"} ↗</a>
        <p>{zh ? "另一份能完整计价的样例里，两笔使用费连单价都一样。我把组别和用量留在每一行。现在只改第 1 组，能看到第 2 组仍然按原价算。" : "A second, fully priced example had two identical fees. Showing group and quantity on each row makes it possible to check that a price override affects just one group."}</p>
      </div>
      <QuoteExample zh={zh} />
      <div className="az-quantity">
        <div>
          <h4>{zh ? "送检 12 份，为什么按 30 份算？" : "12 samples received. Why bill for 30?"}</h4>
          <p>{zh ? "AI 从委托里找条件，价目规则决定金额。这条样例按 30 份计费。报价面板与内部计算表共用同一笔行金额。" : "AI reads the brief. The pricing rule sets the billable quantity to 30 in this example. The quote and the internal spreadsheet use the same line amount."}</p>
        </div>
        <div className="az-units">
          {[12, 30].map(n => <div key={n}>
            <span>{n === 12 ? (zh ? "实际送检" : "Received") : (zh ? "规则计费" : "Billed")} <b>{n}</b></span>
            <i aria-hidden="true">{Array.from({length: 30}, (_, i) => <i key={i} data-on={i < n} />)}</i>
          </div>)}
          <strong>30 × $27.69 = $830.70</strong>
        </div>
      </div>
    </section>
  );
}

const phases = [
  { img: "risks", zh: "核对风险", en: "Check risks", risk: 0, review: null,
    cn: "一条缺失出现在 Day 28。可以退回替换材料，也可以逐条接受风险。最后一条的按钮改成「确认并生成」，提前讲明点击的后果。",
    text: "A Day 28 value is missing. You can replace the files or accept the risks individually. On the last one, the button changes to “Confirm and generate”." },
  { img: "suggestions", zh: "复核建议", en: "Review notes", risk: 3, review: 0,
    cn: "草稿已经生成。专家检查再次提到这处缺失，这次要看 QC 报告，判断它是否影响结论措辞。风险已接受，建议仍需逐条处理。",
    text: "The draft is ready. The Day 28 issue returns in the review. This time the QC report helps the reviewer assess the wording of the conclusion. All three suggestions are still open." },
  { img: "complete", zh: "等待签核", en: "Sign-off pending", risk: 3, review: 3,
    cn: "两个进度都是 3/3，系统生成了建议文档。研究负责人、质量保证人员和统计人员仍需分别签核。我的演示停在这里。",
    text: "Both lists are complete. The system has compiled a review record. The study director, QA and statistics team still need to sign off. This is where the demo ends." },
];

function Report({ zh }: Locale) {
  const [index, select] = useState(0);
  const phase = phases[index];
  return (
    <section className="az-feature az-report" id="bioaz-report" tabIndex={-1}>
      <header>
        <span className="az-label">02 / {zh ? "肿瘤报告" : "Oncology report"}</span>
        <h3>{zh ? <>两个 3/3，<span>为什么还在等？</span></> : "Two completed lists. Why wait?"}</h3>
        <p>{zh ? "我跟着一处缺失，从原始表格走到审核意见。沿途有三个不同的决定。" : "I followed one missing value from the source file to the review notes. Three different decisions surfaced along the way."}</p>
      </header>
      <div className="az-stages" role="group" aria-label={zh ? "切换演示阶段" : "Explore review stages"}>
        {phases.map((step, i) => <button key={step.img} type="button" aria-pressed={index === i} onClick={() => {
          if (index !== i) { select(i); tactileFeedback("tick"); }
        }}><span aria-hidden="true">0{i + 1}</span> {zh ? step.zh : step.en}</button>)}
      </div>
      <div className="az-review">
        <a className="az-review__screen" href={media + phase.img + ".png"} target="_blank" rel="noopener noreferrer">
          <span className="az-review__preview">
            <span data-view={phase.img}>
              <img src={media + phase.img + ".png"} width="2880" height="1920" loading="lazy"
                alt={zh ? phase.zh + "的原型界面" : "Prototype showing " + phase.en.toLowerCase()} />
            </span>
          </span>
          <span className="az-review__link">{zh ? "查看完整界面" : "View full screen"} ↗</span>
        </a>
        <div className="az-review__note" aria-live="polite" aria-atomic="true">
          <div className="az-counts">
            {([phase.risk, phase.review] as const).map((n,i) => <div key={i}>
              <span>{i ? (zh ? "建议" : "Notes") : (zh ? "风险" : "Risks")}</span>
              <i aria-hidden="true">{[1,2,3].map(j => <i key={j} data-on={n !== null && n >= j} />)}</i>
              <b>{n === null ? (zh ? "未开始" : "Not started") : n + "/3"}</b>
            </div>)}
          </div>
          <p>{zh ? phase.cn : phase.text}</p>
        </div>
      </div>
      <footer className="az-download">
        <div><strong>{zh ? "完整案例 · 中文 PDF" : "Full case study · Chinese PDF"}</strong><small>{zh ? "含系统图、费用构成、组件解剖和浏览器走查" : "Workflow map, cost breakdown, UI anatomy and browser checks"}</small></div>
        <a href={bioazPdf} download>{zh ? "下载" : "Download"} · 9.5 MB <span aria-hidden="true">↓</span></a>
      </footer>
    </section>
  );
}

export function BioAZRedesign({ zh }: Locale) {
  return <><Workbench zh={zh} /><Pricing zh={zh} /><Report zh={zh} /></>;
}
