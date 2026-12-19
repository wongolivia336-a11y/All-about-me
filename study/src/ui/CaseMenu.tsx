import { useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n";
import "./CaseMenu.css";

type Chapter = [selector: string, zh: string, en: string];
const sections: Partial<Record<string, Chapter[]>> = {
  "bioaz-agent-workbench": [
    ["", "概览", "Overview"], ["#bioaz-dmpk", "DMPK 报价", "DMPK quotes"],
    ["#bioaz-report", "肿瘤报告", "Reports"], ["#bioaz-workbench", "实习记录", "Internship"],
    ["#bioaz-panels", "面板交互", "Panels"],
    ["#bioaz-qa", "QA 标注", "QA canvas"], ["#bioaz-knowledge", "逐页检索", "Retrieval"],
    ["#bioaz-eval", "自动评测", "Evaluation"], [".az-system", "设计系统", "Design system"],
  ],
  "knock-knock": [
    ["", "敲两下", "Knock twice"], [".kk-concept", "课程与造型", "Course & form"],
    [".kk-score", "再见面", "Next time"], [".kk-inputs", "手势取舍", "Gestures"],
    [".kk-records", "声纹与捎信", "Rhythm & mail"], [".kk-island-story", "群岛与成长", "Islands & growth"],
  ],
  peekaboo: [
    ["", "放映", "Screening"], [".pb-book", "两局捉迷藏", "Two rounds"],
    [".pb-sound", "钢琴停下时", "The piano rests"], [".pb-count", "默数到十", "Count to ten"],
    [".pb-paper", "纸上放映室", "Paper theatre"],
  ],
  qiaopi: [
    ["", "三联图", "Triptych"], [".qp-note", "此岸 · 地图", "Departure"],
    [".qp-note:nth-of-type(2)", "流转 · 桑基图", "Transit"], [".qp-note:nth-of-type(3)", "彼岸 · 雨幕", "Arrival"],
    [".qp-pair--rain", "115 封家书", "115 letters"], [".qp-pair--seed", "蒲公英", "Dandelions"],
  ],
  "zhenru-temple": [
    ["", "抬头看屋脊", "Roof ridge"], [".hall-section", "屋顶剖面", "Section"],
    [".hall-timber", "跨间木构", "Timber"], [".hall-record", "建模提案", "Model proposal"],
    [".zr__highlights", "原讲稿", "Lecture"],
  ],
};

// Jump within the current sheet. A chapter change never creates a history
// entry, so Back always goes to the spot that opened the case.
export function CaseMenu({ id }: { id: string }) {
  const wrap = useRef<HTMLLabelElement>(null);
  const { language } = useLanguage();
  const zh = language === "zh";
  const items = sections[id];
  const [current, setCurrent] = useState(0);
  useLayoutEffect(() => {
    const header = wrap.current?.parentElement;
    const paper = header?.parentElement;
    if (!paper || !header || !items) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = header.getBoundingClientRect().bottom + paper.clientHeight * .2;
      let chapter = 0;
      items.forEach(([selector], i) => {
        if (!selector) return;
        const target = paper.querySelector(selector);
        if (target && target.getBoundingClientRect().top <= line) chapter = i;
      });
      const range = paper.scrollHeight - paper.clientHeight;
      if (range > 0 && paper.scrollTop >= range - 2) chapter = items.length - 1;
      setCurrent(chapter);
      header.style.setProperty("--case-progress", String(range > 0 ? Math.min(1, Math.max(0, paper.scrollTop / range)) : 0));
    };
    const update = () => { if (!frame) frame = requestAnimationFrame(read); };
    const sizing = new ResizeObserver(update);
    const watchReader = () => {
      if (header.nextElementSibling) sizing.observe(header.nextElementSibling);
      update();
    };
    const added = new MutationObserver(watchReader);
    added.observe(paper, { childList:true });
    watchReader();
    paper.addEventListener("scroll", update, { passive:true });
    return () => {
      paper.removeEventListener("scroll", update);
      added.disconnect();
      sizing.disconnect();
      cancelAnimationFrame(frame);
      header.style.removeProperty("--case-progress");
    };
  }, [items]);
  if (!items) return null;
  return <label className="case-menu" ref={wrap}>
    <svg width="15" height="14" viewBox="0 0 15 14" aria-hidden="true">
      <path d="M1 2h2m2 0h9M1 7h2m2 0h9M1 12h2m2 0h6" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
    <strong aria-hidden="true">{items[current]?.[zh ? 1 : 2]}</strong>
    <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true"><path d="m1 1 5 5 5-5" stroke="currentColor" strokeWidth="1.4"/></svg>
    <select aria-label={zh ? "跳到章节" : "Jump to chapter"} value={current}
      onChange={event => {
        const header = wrap.current?.parentElement;
        const paper = header?.parentElement;
        if (!paper || !header) return;
        const index = Number(event.target.value);
        const selector = items[index][0];
        const target = selector && paper.querySelector(selector);
        const top = target ? paper.scrollTop + target.getBoundingClientRect().top - header.getBoundingClientRect().bottom - 15 : 0;
        setCurrent(index);
        paper.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }}>
      {items.map(([key, cn, en], i) => <option key={key} value={i}>{zh ? cn : en}</option>)}
    </select>
  </label>;
}
