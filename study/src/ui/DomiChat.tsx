import { useLayoutEffect, useRef, useState } from "react";
import { sectionText, useLanguage } from "../i18n";
import { RoomSheet } from "./Panel";
import "./DomiChat.css";

// Only public stories from the portfolio. Nothing is sent or persisted.
const stories = [
  {
    match: /侨批|潮来有信|潮汕|蒲公英|家书|那封信|the letter|qiaopi|letters? (on the tide|home)/i,
    zh: ["什么是侨批？", "一封家书，连同一笔钱，从南洋寄回潮汕。第三张海报上有朵蒲公英，顺着细线看，就知道谁在给谁写信了。", "看《潮来有信》"],
    en: ["What’s a qiaopi?", "A letter sent home with a remittance, all the way from Southeast Asia to Chaoshan. Follow the fine lines of the dandelion on the third poster to see who wrote to whom.", "Letters on the Tide"],
    href: "#index/question/qiaopi",
  },
  {
    match: /实习|工作台|报价|报告|bioaz|dmpk|agent|internship|workbench|quote/i,
    zh: ["她实习做了什么？", "在 BioAZ，她给审报告的人做了个工作台。比如你看见一个数，心里犯嘀咕，就能回去核对它的出处。", "看工作台"],
    en: ["Her internship?", "At BioAZ she designed a workbench for people reviewing reports. If a figure looks odd, you can trace it back to its source.", "See the workbench"],
    href: "#index/build/bioaz-agent-workbench",
  },
  {
    match: /手记|写作|写了|写什么|作茧|小说|故事|\b(writ\w+|fiction|stor(?:y|ies)|journal|cocoon)\b/i,
    zh: ["她写什么？", "写手记，也写小说。《作茧》里，年轻诗人一觉醒来，想喊一声守岛的老人，才发觉自己连他叫什么都不知道。", "读《作茧》"],
    en: ["What does she write?", "Notes and short stories. In Cocoon, a young poet wakes up and goes to call out to the old island keeper. That’s when he realises he never asked his name.", "Read Cocoon in Chinese"],
    href: "#index/journal/cocoon",
  },
  {
    match: /多米|猫|你是|喵|你好|and you|\b(hi|hello|hey)\b|\b(domi|cats?|meow)\b|who are you/i,
    zh: ["你是谁？", "我是多米，Olivia 家的猫。椅子上的这个是我，电脑里还有一个。戳破一个泡泡，它就叫一声。", "看电脑里的多米"],
    en: ["Who are you?", "I’m Domi, Olivia’s cat. That’s me on the chair. There’s another me on the computer who meows when you pop a bubble.", "Meet my desktop twin"],
    href: "#index/play/meow-gallery",
  },
  {
    match: /同济|学校|学历|专业|读什么|读书|上学|大学|设计师|她是谁|做什么|作品|介绍|(?:olivia|王心蕊)\s*是谁|^(olivia( wong)?|王心蕊|她)[?？]?\s*$|\b(tongji|study|studies|studying|school|university|portfolio|design|projects?)\b|who(['’]s| is) (she|olivia)|what does (she|olivia) do/i,
    zh: ["Olivia 是谁？", "王心蕊。她在同济读人工智能与数据设计。做真如寺模型的时候，她发现大殿的屋顶里面，还藏着一层屋顶。", "看她的研究"],
    en: ["Who’s Olivia?", "Olivia Wong studies AI and Data Design at Tongji. While modelling the main hall of Zhenru Temple, she found a second roof hidden inside the first.", "Explore her research"],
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
              ? "这件事我不知道。她的学校、实习、侨批和小说，我倒知道一些。"
              : "I don’t know that one. Try asking about school, the BioAZ internship, qiaopi or her stories."}</p>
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
