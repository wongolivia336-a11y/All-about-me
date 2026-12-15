import { useLayoutEffect, useRef, useState } from "react";
import { sectionText, useLanguage } from "../i18n";
import { RoomSheet } from "./Panel";
import "./DomiChat.css";

// Only public stories from the portfolio. Nothing is sent or persisted.
const stories = [
  {
    match: /侨批|潮来有信|潮汕|蒲公英|家书|那封信|the letter|qiaopi|letters? (on the tide|home)/i,
    zh: ["那封信呢？", "从南洋寄回潮汕，家书和钱一起走。你看第三张图，Olivia 把人和人之间的联系画成了蒲公英。", "潮来有信"],
    en: ["The letter?", "Letters and money travelled home to Chaoshan together. In the third poster, Olivia drew family ties as dandelions.", "Letters on the Tide"],
    href: "#index/question/qiaopi",
  },
  {
    match: /实习|工作台|报价|报告|bioaz|dmpk|agent|internship|workbench|quote/i,
    zh: ["她的实习", "在 BioAZ，Olivia 把报价和报告放回同一个研究项目里。点下确认之前，得能查到一个数字是怎么算出来的。", "看工作台"],
    en: ["Internship", "At BioAZ, Olivia brought quotes and reports into one project. Before you sign off, you can trace a number back to its inputs.", "BioAZ"],
    href: "#index/build/bioaz-agent-workbench",
  },
  {
    match: /手记|写作|写了|写什么|作茧|小说|故事|\b(writ\w+|fiction|stor(?:y|ies)|journal|cocoon)\b/i,
    zh: ["她写什么？", "她写设计手记，也写小说。《作茧》里，一个年轻诗人到了荒岛，守了五十年岛的老人正要离开。", "读《作茧》"],
    en: ["Writing", "She writes design notes and fiction. In Cocoon, a young poet reaches an island as its keeper of fifty years prepares to leave.", "Cocoon · 中文"],
    href: "#index/journal/cocoon",
  },
  {
    match: /多米|猫|你是|喵|你好|and you|\b(hi|hello|hey)\b|\b(domi|cats?|meow)\b|who are you/i,
    zh: ["你是谁？", "我是多米，Olivia 家的猫。她还给我做了个桌面分身。戳破一颗泡泡，就能听到一声猫叫。", "看桌面多米"],
    en: ["And you?", "I’m Domi, Olivia’s cat. She made a desktop version of me, too. Pop one of the bubbles to hear a meow.", "meow gallery"],
    href: "#index/play/meow-gallery",
  },
  {
    match: /同济|学校|学历|专业|读什么|读书|上学|大学|设计师|她是谁|做什么|作品|介绍|(?:olivia|王心蕊)\s*是谁|^(olivia( wong)?|王心蕊|她)[?？]?\s*$|\b(tongji|study|studies|studying|school|university|portfolio|design|projects?)\b|who(['’]s| is) (she|olivia)|what does (she|olivia) do/i,
    zh: ["Olivia 是谁？", "王心蕊，Olivia。她在同济大学读人工智能与数据设计，做 AI 产品和用户体验。你想先听她的实习，还是那封漂洋过海的信？", "教育与研究"],
    en: ["Who’s Olivia?", "Olivia Wong studies AI & Data Design at Tongji University. She designs AI products and user experiences. Curious about her internship or the letter that crossed the sea?", "Education"],
    href: "#index/quick/education",
  },
];

const prompts = [[1, 4, 2], [4, 0, 3], [0, 4, 3], [4, 2, 1], [1, 0, 2]];
type Turn = { question: string; story: number };

export function DomiChat() {
  const { language } = useLanguage();
  const zh = language === "zh";
  const intro = sectionText("domi", language);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const last = turns.at(-1)?.story ?? -1;
  const placeholder = zh ? "问问多米…" : "Ask Domi…";

  function ask(question: string, story = stories.findIndex(item => item.match.test(question))) {
    if (!question) return;
    setTurns(history => [...history.slice(-4), { question, story }]);
  }

  useLayoutEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, language]);

  return (
    <RoomSheet title={zh ? "多米" : "Domi"} kicker={zh ? "本地问答 · 关闭即清空" : "Offline · Clears on close"} className="domi-chat">
      <div className="domi-chat__log" role="log" aria-label={zh ? "和多米聊天" : "Chat with Domi"} tabIndex={0} ref={log}>
        {!turns.length && <p>{intro?.body}</p>}
        {turns.map(({ question, story }, index) => {
          const answer = stories[story]?.[language];
          return <div key={index}>
            <p className="domi-chat__question">{question}</p>
            <p>{answer ? <>{answer[1]} <a href={stories[story].href}>{answer[2]} ↗</a></> : zh
              ? "这个我还不知道。可以问我 Olivia 的学校、实习、侨批、小说，或者我的猫叫泡泡。"
              : "I don’t know that one. Ask about Olivia’s studies, internship, letters, fiction or my meow bubbles."}</p>
          </div>;
        })}
      </div>
      <div className="domi-chat__prompts">
        {(prompts[last] ?? [4, 0, 3]).map((story, index) => {
          const text = stories[story][language][0];
          return <button key={index} type="button" onClick={() => ask(text, story)}>{text}</button>;
        })}
      </div>
      <form className="domi-chat__entry" onSubmit={event => {
        event.preventDefault();
        ask(draft.trim());
        setDraft("");
      }}>
        <input type="text" value={draft} maxLength={160} autoComplete="off" placeholder={placeholder}
          aria-label={placeholder} enterKeyHint="send" onChange={event => setDraft(event.target.value)}
          onKeyDown={event => { if (event.nativeEvent.isComposing) event.stopPropagation(); }} />
        <button type="submit" disabled={!draft.trim()} aria-label={zh ? "发送" : "Send"}>↑</button>
      </form>
    </RoomSheet>
  );
}
