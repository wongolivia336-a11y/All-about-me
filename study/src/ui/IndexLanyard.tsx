import { useId, useState, type KeyboardEvent, type Ref } from "react";
import { tactileFeedback } from "../interaction/tactile";
import { useLanguage } from "../i18n";
import { LanyardConnector, LanyardPin } from "./LanyardHardware";
import { useLanyardMotion } from "./useLanyardMotion";
import { bioAZProjectCount, type BioAZProjectId } from "./bioazCases";
import "./IndexLanyard.css";

export interface BadgeItem {
  title: string;
  role: string;
  accent: string;
  description: string;
  illustration?: string;
}

type LanyardProps = {
  item: BadgeItem;
  language: "zh" | "en";
  flipped: boolean;
  turn: () => void;
  onOpen?: () => void;
  onFocus?: () => void;
  onArrow?: (step: number) => void;
  cardRef?: Ref<HTMLButtonElement>;
  reducedMotion?: boolean;
};

function TurnArrow() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 11a8 8 0 0 1 14-4l2 3m.5-5-.5 5-5-1M20 13a8 8 0 0 1-14 4l-2-3m-.5 5 .5-5 5 1" />
    </svg>
  );
}

export function LanyardBadge({ item, language, flipped, turn, onOpen, onFocus, onArrow, cardRef, reducedMotion }: LanyardProps) {
  const hanger = useLanyardMotion(reducedMotion);
  const noteId = useId();
  const zh = language === "zh";
  const turnLabel = flipped ? (zh ? "翻回正面" : "Turn to front") : (zh ? "翻到背面" : "Turn over");
  const flip = () => { turn(); tactileFeedback("tick"); };
  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && flipped) {
      event.preventDefault();
      event.stopPropagation();
      flip();
    } else if (onArrow && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      onArrow(event.key === "ArrowRight" ? 1 : -1);
    }
  };
  return (
    <div className="fh-lanyard" data-mode={onOpen ? "index" : "reader"} onKeyDown={keyDown}>
      <LanyardPin />
      <div ref={hanger} className="fh-lanyard__pivot" data-back={flipped}>
        <LanyardConnector />
        {!reducedMotion && (
          <button className="fh-lanyard__grip" type="button" data-pull="reel"
            aria-label={zh ? "拉动挂绳" : "Pull the badge cord"} onClick={() => tactileFeedback("tick")} />
        )}
        <div className="fh-lanyard__body">
          <button type="button" className="fh-lanyard__open" data-pull="card" ref={cardRef}
            aria-label={onOpen ? (zh ? "查看我在 BioAZ 的实习项目" : "View my projects at BioAZ") : item.title + " · " + turnLabel}
            aria-pressed={onOpen ? undefined : flipped} aria-haspopup={onOpen ? "dialog" : undefined}
            aria-describedby={flipped ? noteId : undefined} onFocus={onFocus}
            onClick={(event) => {
              if (!onOpen) return flip();
              event.currentTarget.focus({ preventScroll: true });
              onOpen();
              tactileFeedback("press");
            }}>
            <span className="fh-lanyard__plate">
              <span className="fh-lanyard__paper" aria-hidden={flipped}>
                <span className="fh-lanyard__band">FOUR <i /> HEARTS</span>
                <strong>{item.title}{onOpen && <span aria-hidden="true">↗</span>}</strong>
                <span className="fh-lanyard__role">{item.role}</span>
                {item.illustration && <img src={item.illustration} alt="" loading="lazy" decoding="async" draggable={false} />}
                <span className="fh-lanyard__credit">OLIVIA WONG</span>
              </span>
              <span className="fh-lanyard__paper fh-lanyard__note" aria-hidden={!flipped}>
                <span className="fh-lanyard__band">FOUR <i /> HEARTS</span>
                <strong>{item.title}{onOpen && <span aria-hidden="true">↗</span>}</strong>
                <span id={noteId} className="fh-lanyard__text">{item.description}</span>
                <span className="fh-lanyard__credit">OLIVIA WONG</span>
              </span>
            </span>
          </button>
          {onOpen
            ? <button type="button" className="fh-lanyard__turn" aria-label={turnLabel} title={turnLabel} aria-pressed={flipped} onClick={flip}><TurnArrow /></button>
            : <span className="fh-lanyard__turn" aria-hidden="true"><TurnArrow /></span>}
        </div>
      </div>
    </div>
  );
}

function BioAZNotes({ zh, onOpen }: { zh: boolean; onOpen: (project: BioAZProjectId) => void }) {
  const open = (button: HTMLButtonElement, project: BioAZProjectId) => {
    button.focus({ preventScroll: true });
    onOpen(project);
    tactileFeedback("press");
  };
  return (
    <aside className="fh-bioaz-notes" aria-label={zh ? "BioAZ 设计手记" : "BioAZ design notes"}>
      <button type="button" className="fh-bioaz-project" aria-haspopup="dialog"
        aria-label={zh ? "查看 DMPK 报价项目" : "Read about DMPK quotes"}
        onClick={event => open(event.currentTarget, "dmpk")}>
        <span className="fh-bioaz-heading">
          {zh ? "DMPK 报价" : "DMPK quotes"}
          <svg viewBox="0 0 120 38" aria-hidden="true">
            <path d="M98 6C70 1 7 5 5 21S108 41 115 19C118 8 88 4 69 4" />
          </svg>
        </span>
        <svg className="fh-bioaz-branches" viewBox="0 0 150 34" aria-hidden="true">
          <path d="M75 1Q74 19 76 31M75 9Q33 9 21 30M74 9Q115 6 129 30" />
          <path d="M20 23L21 31L29 28M71 26L76 32L80 25M121 27L130 31L129 23" />
        </svg>
        <span className="fh-bioaz-tasks">
          <span>{zh ? "参数" : "Inputs"}</span>
          <span>{zh ? "规则" : "Rules"}</span>
          <span>{zh ? "金额" : "Price"}</span>
        </span>
        <span className="fh-bioaz-arrow" aria-hidden="true">↗</span>
      </button>
      <button type="button" className="fh-bioaz-review" aria-haspopup="dialog"
        aria-label={zh ? "查看肿瘤研究报告的起草与复核" : "Read about drafting and reviewing oncology reports"}
        onClick={event => open(event.currentTarget, "report")}>
        <span className="fh-bioaz-heading">
          {zh ? "肿瘤研究报告" : "Report review"}
          <svg viewBox="0 0 124 9" aria-hidden="true">
            <path d="M3 6Q59 0 121 4Q92 4 70 7" />
          </svg>
        </span>
        <span>{zh ? "AI 写初稿，" : "AI writes a draft."}</span>
        <span>{zh ? "交给专家复核。" : "Experts review it."}</span>
        <span className="fh-bioaz-arrow" aria-hidden="true">↗</span>
      </button>
    </aside>
  );
}

export function IndexLanyard({ onOpen }: { onOpen: (project: BioAZProjectId) => void }) {
  const { language, copy } = useLanguage();
  const [back, setBack] = useState(false);
  const item = {
    title: "BioAZ",
    role: language === "zh" ? "AI 产品与 Agent 工作流设计" : "AI product and agent workflow design",
    illustration: "/visuals/quick-read/experience/bioaz-workflow.png",
    accent: "#b1bed1",
    description: copy.experienceBody,
  };
  return (
    <div className="record-content fh-lanyard-index">
      <LanyardBadge item={item} language={language} flipped={back} turn={() => setBack(value => !value)} onOpen={() => onOpen("workbench")} />
      <BioAZNotes zh={language === "zh"} onOpen={onOpen} />
      <div className="fh-bioaz-index">
        <button type="button" aria-haspopup="dialog" onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          onOpen("knowledge");
          tactileFeedback("press");
        }}>
          {language === "zh" ? "知识库、QA 审核与自动化评测" : "Knowledge base, QA and evals"}
          <span>{language === "zh" ? `全部 ${bioAZProjectCount} 项` : `All ${bioAZProjectCount} projects`} <i aria-hidden="true">↗</i></span>
        </button>
      </div>
    </div>
  );
}
