import { useId, useState, type KeyboardEvent, type Ref } from "react";
import { tactileFeedback } from "../interaction/tactile";
import { useLanguage } from "../i18n";
import { LanyardConnector, LanyardRail } from "./LanyardHardware";
import { useLanyardMotion } from "./useLanyardMotion";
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
      <LanyardRail />
      <div ref={hanger} className="fh-lanyard__pivot" data-back={flipped}>
        <LanyardConnector />
        {!reducedMotion && (
          <button className="fh-lanyard__grip" type="button" data-pull="reel"
            aria-label={zh ? "拉动工牌挂绳" : "Tug the retractable cord"} onClick={() => tactileFeedback("tick")} />
        )}
        <div className="fh-lanyard__body">
          <button type="button" className="fh-lanyard__open" data-pull="card" ref={cardRef}
            aria-label={onOpen ? (zh ? "打开 BioAZ 实习档案" : "Open BioAZ experience") : item.title + " · " + turnLabel}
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

export function IndexLanyard({ onOpen }: { onOpen: () => void }) {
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
      <LanyardBadge item={item} language={language} flipped={back} turn={() => setBack(value => !value)} onOpen={onOpen} />
    </div>
  );
}
