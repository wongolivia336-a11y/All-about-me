import type { ArchiveEntry } from "../data/library";
import { projectText, useLanguage } from "../i18n";
import { ProjectLink } from "./ProjectLink";
import { BioAZRedesign, CaseOpening, bioazPdf } from "./BioAZRedesign";
import "./BioAZCase.css";
import "./BioAZRedesign.css";

const assets = "/portfolio/bioaz-case/";

function Screen({ name, alt, caption, zoom }: {
  name: "space" | "parameters" | "report";
  alt: string;
  caption: string;
  zoom: string;
}) {
  const src = assets + name + ".png";
  return (
    <figure className={"az-screen az-screen--" + name}>
      <span className="az-frame">
        <img src={src} alt={alt} width="2880" height="1800" loading="lazy" />
      </span>
      <figcaption>
        <span>{caption}</span>
        <a href={src} target="_blank" rel="noopener noreferrer" aria-label={zoom + " · " + caption}>{zoom} <span aria-hidden="true">↗</span></a>
      </figcaption>
    </figure>
  );
}

// Public mock finding f5 and revision d3 in modules/qa-review/reviewData.ts.
// Keep the physical page, printed reference and version distinct throughout.
function PageProof({ zh }: { zh: boolean }) {
  return (
    <figure className="az-proof">
      <div className="az-pages">
        {[["v2", "17"], ["v3", "4"]].map(([version, number]) => (
          <div key={version} className="az-proof-page">
            <div className="az-paper">
              <div><strong>{version}</strong><span>{zh ? "文档第 5 页" : "File page 5"}</span></div>
              <i aria-hidden="true" />
              <div><small>COA</small><mark>{number} / 7</mark></div>
            </div>
            <div className="az-margin">
              <strong>{version === "v2"
                ? zh ? "QA 标注" : "QA finding"
                : zh ? "修订后复核" : "Recheck"}</strong>
              <span>{version === "v2"
                ? zh ? "全文只有 7 页，怎么会有第 17 页？" : "Page 17 in a seven-page document?"
                : zh ? "同一位置已改为第 4 页。" : "The same field now reads page 4."}</span>
            </div>
          </div>
        ))}
      </div>
      <figcaption>{zh ? "画布示意，取自 QA 原型的模拟批注与修订记录。" : "Canvas detail redrawn from a mock QA finding and its revision."}</figcaption>
    </figure>
  );
}

function Retrieval({ zh }: { zh: boolean }) {
  const steps = [
    [zh ? "jev 初筛图书" : "jev selects books", "M8 46h60M12 45V15h8v30m4 0V9h9v36m4 0V12h9v33m3-29 8-2 8 29-8 2zM14 22h4m8-6h5m-5 3h5m8 17h5m10-13 5-1"],
    [zh ? "按目录找到章节" : "Check the contents", "M7 12Q22 7 37 14Q52 7 67 12v33Q52 40 37 47Q22 40 7 45zM37 14v33M13 19h16m-16 5h16m-16 5h12m19-10h14m-14 5h17m-17 5h17m-17 5h10"],
    [zh ? "原问题与每页配对" : "Pair each page with the query", "M14 39H9V8h26v5M20 44h-5V14h26v5M21 20h26v29H21zM26 26h15m-15 5h15m-15 5h8M50 33h8l8-7V9H42v7M51 16c0-4 7-4 7 0 0 3-4 2-4 6m0 3v.5"],
    [zh ? "精读高分页" : "Read the top pages", "M46 46H17V8h26l8 8v5M43 8v9h8M23 17h13m-13 6h16m-16 6h10m-10 6h8M59 34a10 10 0 1 1-20 0 10 10 0 1 1 20 0zm-3 7 8 8M45 34l3 3 5-6"],
  ];
  return (
    <ol className="az-search">
      {steps.map(([label, path]) => (
        <li key={label}>
          <svg width="74" height="54" viewBox="0 0 74 54" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
            <path d={path} />
          </svg>
          <span>{label}</span>
        </li>
      ))}
    </ol>
  );
}

export function BioAZCase({ entry }: { entry: ArchiveEntry }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const project = projectText(entry, language);
  const zoom = t("看全图", "Full image");
  const repo = entry.links.find(item => item.label === "GitHub")?.url;
  const prototype = entry.links.find(item => item.label === "打开原型")?.url;
  function links(...labels: string[]) {
    return entry.links.map(({ label, url }, index) => labels.includes(label) && (
      <ProjectLink key={url} href={url} target="_blank" rel="noopener noreferrer">
        {label === "打开原型" ? t("公开原型", "Public demo") : project.links[index]} <span aria-hidden="true">↗</span>
      </ProjectLink>
    ));
  }

  return (
    <article className="az-case">
      <header className="az-mast">
        <div className="az-byline">
          <span><img src={assets + "symbol.svg"} width="22" height="22" alt="" />{entry.year} / {t("产品设计实习 · 个人重构", "Internship · Redesign")}</span>
          <div className="az-links">
            <a href={bioazPdf} target="_blank" rel="noopener noreferrer">{t("完整案例 PDF", "PDF · Chinese")} <span aria-hidden="true">↗</span></a>
            {links("打开原型", "GitHub")}
          </div>
        </div>
        <CaseOpening zh={zh} />
      </header>
      <BioAZRedesign zh={zh} />

      <section className="az-entry" id="bioaz-workbench" tabIndex={-1}>
        <div>
          <span className="az-label">{t("实习记录 / 公开原型", "Internship notes / public prototype")}</span>
          <h3>{t("先找到项目", "Start with the study")}</h3>
          <p>{t("最初，每位助手都有自己的工作区。要接手一份报告，我得先知道同事上次找了谁。",
            "Each assistant originally had a separate workspace. To pick up a report, I had to know which assistant my colleague had used.")}</p>
          <p>{t("我把入口改成了项目。进了项目空间，就能接着上次的任务做。新任务也先选空间，再说想做什么。系统负责分派，文件和产物都留在项目里。",
            "I made the project the starting point. Open it to resume work. For a new task, choose a space and describe what you need. The system routes the task and keeps files and drafts together.")}</p>
        </div>
        <Screen name="space" zoom={zoom}
          alt={t("项目空间内有报价、报告和 QA 入口，侧栏按空间列出任务", "The project holds quotes, reports and QA tasks, with earlier work in the sidebar")}
          caption={t("项目空间 · 公开演示，模拟数据", "Project space · prototype with sample data")} />
      </section>

      <section className="az-chapter" id="bioaz-panels">
        <header className="az-head">
          <div>
            <span className="az-label">{t("任务与面板", "Tasks and panels")}</span>
            <h3>{t("同一个右栏，为什么一开一关？", "When should the side panel open?")}</h3>
          </div>
          <p>{t("我把报价和写报告并排看。报价从第一句话起就有参数要核对，报告却要等初稿出来，右边才有东西可读。",
            "A quote has inputs to check from the first message. A report has little to show alongside the conversation until a draft exists.")}</p>
        </header>
        <div className="az-pair">
          <div>
            <Screen name="parameters" zoom={zoom}
              alt={t("DMPK 参数收集面板与输入材料并排，分组中可以看到待填项", "DMPK parameters and their source material side by side, including incomplete fields")}
              caption={t("DMPK 报价 · 右栏展开", "DMPK quote · panel open")} />
            <h4>{t("一笔费用，怎样讲清楚？", "Explaining a single charge")}</h4>
            <p>{t("假如客户只圈出报价单上的一行，商务同事得能倒着查。我把参数和费用按同样的顺序分组。模型读参数、解释结果，系统按定价规则计算金额。缺少的参数留给人确认。",
              "If a client circles one line, sales needs to work backwards. I grouped the inputs in the same order as the charges. The model reads and explains them, pricing rules determine the amount, and people confirm missing information.")}</p>
            <div className="az-links">{links("报价源码")}</div>
          </div>
          <div>
            <Screen name="report" zoom={zoom}
              alt={t("肿瘤报告会话等待上传方案与数据，右栏尚未打开", "The oncology report workspace awaits a protocol and data, with the side panel closed")}
              caption={t("肿瘤报告 · 右栏收起", "Oncology report · panel closed")} />
            <h4>{t("先发现疑点，再写初稿", "Flag doubts before drafting")}</h4>
            <p>{t("材料里有一处拿不准，模型也能写出一句很像结论的话。我把校验放到起草前。上传后先看风险提示，确认后才生成初稿。专家复核单独占一步。",
              "A polished sentence can make uncertain material sound settled. I put validation before drafting. The user checks flagged issues after upload, then the model drafts the report. Experts review it in a separate step.")}</p>
            <div className="az-links">{links("报告原型", "报告源码")}</div>
          </div>
        </div>
        <aside className="az-rule">
          <strong>{t("手动切换之后", "After a manual switch")}</strong>
          <p>{t("系统可以随进度建议下一个页签。用户一旦自己选了「输入材料」，就让那一页停在那里，哪怕报价已经算完。",
            "The workbench can suggest a tab as the task advances. Once someone chooses “Source materials”, it stays there, even when the quote is ready.")}</p>
        </aside>

        <div id="bioaz-oncology" className="az-compare">
          <div>
            <h4>{t("换成肿瘤报价，哪些能沿用？", "What carries over to oncology quotes?")}</h4>
            <p>{t("两位报价助手共用参数卡和台账。填写、核对的动作没变，分组却要跟着研究类型走。比如在肿瘤报价里，选择模型会改变后面可选的品系。",
              "Both quoting assistants share input cards and a ledger. The fields follow the study type. In an oncology quote, for instance, the selected model changes the available strain options.")}</p>
          </div>
          <table>
            <thead><tr><th>DMPK</th><th>{t("肿瘤报价", "Oncology")}</th></tr></thead>
            <tbody>
              <tr><td>{t("动物", "Animals")}</td><td>{t("模型与动物", "Model and animals")}</td></tr>
              <tr><td>{t("实验", "Experiment")}</td><td>{t("实验设计", "Study design")}</td></tr>
              <tr><td>{t("检测", "Testing")}</td><td>{t("给药方案", "Dosing plan")}</td></tr>
              <tr><td>{t("报告与交付", "Report and delivery")}</td><td>{t("检测与交付", "Testing and delivery")}</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section className="az-chapter" id="bioaz-qa">
        <header className="az-head">
          <div>
            <span className="az-label">{t("QA 画布审核", "QA review canvas")}</span>
            <h3>{t("「这里再核对一下」", "“Check this again.”")}</h3>
          </div>
          <p>{t("隔几天再打开报告，「这里」是哪儿？我们把批注放回原页，选中有疑问的文字，意见就带上了引文和位置。纸面页码也可能出错，所以要同时保留版本、文档页和纸面标注。",
            "Open a report days later and “this” could mean anything. On our canvas a reviewer marks the passage, attaching the text and its location to the note. Even a printed page number can be wrong, so we keep the version, file page and printed label together.")}</p>
        </header>
        <PageProof zh={zh} />
        <aside className="az-rule">
          <strong>{t("两次判断", "Two decisions")}</strong>
          <p>{t("QA 采纳了这条意见，撰写人改好了吗？前者是对问题的判断，后者要等新版本回来才知道。我们分开记录这两个状态。",
            "A reviewer can accept a finding while the writer still needs to fix it. The prototype records the review decision separately from the repair status checked against the next version.")}</p>
        </aside>
      </section>

      <section className="az-chapter" id="bioaz-knowledge">
        <header className="az-head">
          <div>
            <span className="az-label">{t("知识库检索", "Knowledge base")}</span>
            <h3>{t("从一架书里找出一页", "From a shelf to a page")}</h3>
          </div>
          <p>{t("去图书馆找资料，我会先挑书，再翻目录。知识库也这样查。jev 先筛书，系统顺着目录找到相关章节，再把每一页和原问题配对，交给 jev 逐页评相关性。系统选出得分靠前的几页，细读后再作答。",
            "At a library I’d choose a few books and scan their contents. Here jev first selects books. The system uses the contents to narrow the search to chapters, then pairs each page with the original question. jev ranks those pairs by relevance. The system reads the highest-ranked pages closely to form an answer.")}</p>
        </header>
        <Retrieval zh={zh} />
        <div className="az-eval" id="bioaz-eval">
          <div>
            <span className="az-label">Benchmark &amp; Evals</span>
            <h3>{t("答对了，却引错了页呢？", "Right answer, wrong page?")}</h3>
            <p>{t("团队用自动化评测反复跑同一套基准题。相关性高，只说明这一页值得读。如果由我给这道题打分，我会把「找对页」「原文能支持」「结论正确」拆开判。",
              "Our team ran automated evaluations against a fixed benchmark. Relevance tells us what to read. I’d score three things separately when writing a test — finding the page, grounding the answer in the text and getting the conclusion right.")}</p>
          </div>
          <div className="az-test">
            <span className="az-label">{t("拟议评测题 · 沿用上面的模拟报告", "Proposed test · same sample report")}</span>
            <h4>{t("原来印成 17 / 7 的那一页，第三版改成了什么？",
              "What replaced the misprinted 17 / 7 in version 3?")}</h4>
            <table>
              <thead><tr><th>{t("判分项", "Criterion")}</th><th>{t("回答 A", "Answer A")}</th><th>{t("回答 B", "Answer B")}</th></tr></thead>
              <tbody>
                <tr><th scope="row">{t("答案", "Answer")}</th><td>4 / 7</td><td>4 / 7</td></tr>
                <tr><th scope="row">{t("所引文档页", "Citation")}</th><td>v3 · p.5</td><td>v3 · p.4</td></tr>
                {([[t("找到目标页", "Right page"), false], [t("原文支持", "Supported"), false], [t("结论正确", "Correct answer"), true]] as const).map(([test, pass]) => (
                  <tr key={test}>
                    <th scope="row">{test}</th>
                    <td className="az-yes">{t("是", "Yes")}</td>
                    <td className={pass ? "az-yes" : "az-no"}>{pass ? t("是", "Yes") : t("否", "No")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="az-chapter az-system">
        <header className="az-head">
          <div>
            <span className="az-label">{t("设计系统", "Design system")}</span>
            <h3>{t("一次悬停，整张卡片都动了", "A card that jumped on hover")}</h3>
          </div>
          <p>{t("鼠标移上去，卡片会把旁边的按钮挤开。翻到工作台的设计记录才发现，业务模块给卡片四边各加了 4 px 内边距。这个细节让我重新看了一遍，哪些样式该留给模块改？",
            "A card pushed its neighbours aside on hover. The workbench design notes trace it to four extra pixels of padding on each edge. That small shift raised a bigger question for me. Which styles should a module be free to change?")}</p>
        </header>
        <figure className="az-padding">
          <div className="az-sizes">
            {[["14", "16", t("常态", "Default")], ["18", "20", t("悬停时", "On hover")]].map(([y, x, label]) => (
              <div key={y}>
                <div className="az-box"><span>{t("参数卡", "Input card")}</span></div>
                <div>{label}<strong>{y} × {x} px</strong></div>
              </div>
            ))}
          </div>
          <figcaption>{t("内边距示意 · 上下 × 左右。悬停后宽和高各多出 8 px。", "Padding, vertical × horizontal. The card grew by 8 px in both dimensions.")}</figcaption>
        </figure>
        <div className="az-spec">
          <div>
            <h4>{t("用颜色区分职责", "Colour by purpose")}</h4>
            <dl>
              <div><dt><img src={assets + "symbol.svg"} width="23" height="23" alt="" />{t("品牌标志", "Brand")}</dt><dd>#2900FF</dd></div>
              <div><dt><span className="az-confirm">{t("确认", "Confirm")}</span>{t("主操作", "Primary action")}</dt><dd>#17191E</dd></div>
              <div><dt><i aria-hidden="true" />{t("Agent 进度", "Agent progress")}</dt><dd>#5C60B8</dd></div>
            </dl>
          </div>
          <div>
            <h4>{t("谁来定尺寸？", "Who owns the dimensions?")}</h4>
            <p>{t("用 4 px 网格安排间距，工具、控件和容器分别用 8、12、16 px 圆角。共享组件管理尺寸与布局。报价和报告模块可以调整语义变量，具体结构只在组件里改。",
              "Spacing follows a 4 px grid. Tools, controls and containers use 8, 12 and 16 px radii. Shared components own dimensions and layout. Quote and report modules can change semantic tokens while structural changes stay in the component.")}</p>
            <div className="az-links">
              {repo && <a href={repo + "/blob/main/docs/design-system.md"} target="_blank" rel="noopener noreferrer">{t("设计规范", "Design guidelines")} <span aria-hidden="true">↗</span></a>}
              {prototype && <a href={prototype + "/design-system"} target="_blank" rel="noopener noreferrer">{t("组件目录", "Component catalogue")} <span aria-hidden="true">↗</span></a>}
            </div>
          </div>
        </div>
      </section>
      <footer className="az-foot">
        <p>{t("我参与了 BioAZ 工作台、报价与报告助手、知识库、QA 和自动化评测的产品设计。实习记录里的截图来自 2026 年 9 月的公开原型。开篇 V2 是实习后个人重构，使用模拟数据，开发与走查有 Codex 辅助。",
          "I contributed to the workbench, quoting and reporting assistants, knowledge retrieval, QA and automated evaluations. The internship notes show the September 2026 public prototype. I revisited it independently after the internship with sample data, using Codex to help implement and test V2.")}</p>
        <div className="az-links">
          {repo && <a href={repo + "/blob/main/modules/qa-review/reviewData.ts"} target="_blank" rel="noopener noreferrer">{t("QA 示例数据", "QA sample data")} <span aria-hidden="true">↗</span></a>}
          {links("邀请函")}
        </div>
      </footer>
    </article>
  );
}
