import { useRef, useState, type ReactNode } from "react";
import type { ArchiveEntry } from "../data/library";
import { useLanguage } from "../i18n";
import { ProjectLink } from "./ProjectLink";
import "./StudioCase.css";

const shelf = "/portfolio/editions/";
type Cue = [number, string, string];

function Film({ title, file, cover, cues, portrait, children }: {
  title: string; file: string; cover: string; cues: Cue[]; portrait?: boolean; children?: ReactNode;
}) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const movie = useRef<HTMLVideoElement>(null);
  const [at, setAt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const jump = (second: number) => {
    const el = movie.current;
    if (!el) return;
    el.currentTime = second;
    void el.play().catch(() => setBlocked(true));
  };
  return <div className={"edition-film" + (portrait ? " edition-film--vert" : "")}>
    <figure>
      <video ref={movie} src={shelf + file + ".mp4"} controls playsInline preload="none"
        poster={shelf + cover} aria-label={title}
        onError={() => setFailed(true)} onPlay={() => setBlocked(false)}
        onTimeUpdate={e => setAt(e.currentTarget.currentTime)}>
        {file !== "stall" && ["zh", "en"].map(lang =>
          <track key={lang} kind="captions" label={lang === "zh" ? "中文" : "English"} srcLang={lang}
            src={shelf + file.split(".")[0] + "." + lang + ".vtt"} />)}
      </video>
      {failed ? <a href={shelf + file + ".mp4"}>{zh ? "打开影片文件" : "Open video file"} ↗</a>
        : blocked && <figcaption>{zh ? "点播放器里的播放键继续。" : "Press play in the video to continue."}</figcaption>}
    </figure>
    <div className="edition-notes">
      {children}
      <div className="edition-cues" role="group" aria-label={zh ? "跳转到影片章节" : "Film chapters"}>
        {cues.map(([second, cn, en], index) => <button key={second} type="button"
          aria-current={at >= second && at < (cues[index + 1]?.[0] ?? Infinity) ? "step" : undefined}
          onClick={() => jump(second)}>
          <time>{String(Math.floor(second / 60)).padStart(2, "0")}:{String(Math.floor(second % 60)).padStart(2, "0")}</time>
          <span>{zh ? cn : en}</span><span aria-hidden="true">▷</span>
        </button>)}
      </div>
    </div>
  </div>;
}

function Launch({ entry }: { entry: ArchiveEntry }) {
  const zh = useLanguage().language === "zh";
  const label = entry.id === "yugo" ? (zh ? "试拼一个故事" : "Build a story")
    : entry.id === "street-stall" ? (zh ? "去摆摊" : "Run a stall") : (zh ? "去咖啡馆" : "Take a seat");
  return <ProjectLink className="edition-go" href={entry.links[0].url} target="_blank" rel="noreferrer">{label}<span>↗</span></ProjectLink>;
}

function Cafe({ entry }: { entry: ArchiveEntry }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  return <>
    <Film key={language} title={zh ? "午休还剩十二分钟" : "Twelve Minutes"} file={"cafe." + language} cover="film-cover.jpg" portrait
      cues={[[0,"午休还剩十二分钟","Twelve minutes left"],[8,"梅洛-庞蒂看见了手","Merleau-Ponty notices the hand"],[13,"波伏瓦问，谁在等你？","Beauvoir asks who’s waiting"],[19,"齐泽克谈享乐","Žižek on enjoyment"],[26.6,"从札记翻到文章原文","From the note to the essay"]]}>
      <small>01 &nbsp; / &nbsp; CAFÉ &nbsp; · &nbsp; 00:40</small>
      <h2 id="project-detail-title">{zh ? <>在场<br/><em>存在主义咖啡馆</em></> : <>Philosopher’s<br/><em>Café</em></>}</h2>
      <p>{zh ? "午休还剩十二分钟。明明可以歇一会儿了，手怎么又摸到了手机？" : "Twelve minutes left on my lunch break. I’m free to relax. So why is my hand on my phone?"}</p>
      <p>{zh ? "我想听听，同一句话落在不同的人耳朵里，哪几个字会重一点。于是我做了一张可以转的咖啡桌。" : "Which words would catch someone else’s ear? I made a café table you can turn to ask the next person."}</p>
      <Launch entry={entry} />
    </Film>
    <figure className="edition-panorama"><img src={shelf + "terrace.webp"} decoding="async" loading="lazy" alt={zh ? "花园露台上可以转动的五人圆桌" : "The five seats on the garden terrace"} /></figure>
    <div className="edition-essay">
      <h3>{zh ? "换座时，带走哪一句？" : "What travels to the next seat?"}</h3>
      <div><p>{zh ? "如果把上一席的回答一起递过去，下一位很容易接着那个人的话讲。我想让他再听一次我的问题。拨动桌沿，只带走我刚才说的话。再问一句「那你呢？」就够了。" : "Pass the whole conversation along and the next speaker may end up answering the previous one. I wanted a fresh reading of my question. Turn the table and only my words travel with me. “And you?” is enough."}</p>
      <p>{zh ? "五个席位共用一个模型，各自有一套听问题的方式。短片里用同一个问题回放三次对话，剪短了等待。书本键能翻到回答参考的札记，再去核对原文。" : "Five seats share a model, each listening for something different. The film replays three responses with the waits trimmed. The book opens the notes behind a reply, with a route back to the text."}</p>
      <a href={entry.links[1].url + "/blob/feat/salon/docs/BLIND.md"} rel="noreferrer" target="_blank">{zh ? "遮住名字，读五份回答" : "Read five replies with the names hidden"} ↗</a></div>
    </div>
  </>;
}

const steps = [
  ["听音辨物", "Listen", "听到「苹果」，指给我看。", "Point to the apple when you hear its name."],
  ["语义关系", "Connect", "苹果长在哪儿？先挑出那棵树。", "Where do apples grow? Find the tree."],
  ["磁吸短语", "Combine", "把「两个」放到「苹果」旁边，听一遍。", "Put ‘two’ next to ‘apples’ and listen."],
  ["句子重组", "Arrange", "树下｜有｜两个苹果。换一种说法也可以。", "There are two apples under the tree. Say it another way, too."],
  ["事件顺序", "Sequence", "地上有一个，又掉下来一个。哪张图放在中间？", "One on the ground, then another falls. Which picture goes in the middle?"],
  ["亲子讲述", "Tell", "孩子挑一张开头，大人接一句。再轮到孩子，指一指也算。", "The child chooses the first picture. An adult continues. On the next turn a gesture counts, too."],
];
function YuGo({ entry }: { entry: ArchiveEntry }) {
  const zh = useLanguage().language === "zh";
  const [step, setStep] = useState(2);
  return <>
    <header className="edition-heading">
      <div><small>02 &nbsp; / &nbsp; DLD &nbsp; · &nbsp; 01:24</small><h2 id="project-detail-title">{zh ? "语果 YuGo" : "YuGo"}</h2></div>
      <p>{zh ? "同一只小鸟，飞上去，还是飞下来？给 4–8 岁有发展性语言障碍的孩子和家人，一起用的普通话练习原型。" : "Same bird. Does it fly up or down? A Mandarin prototype for children aged 4–8 with developmental language disorder and their families."}</p>
      <Launch entry={entry} />
    </header>
    <Film title={zh ? "语果 · 从一个字，讲到自己的故事" : "YuGo · One word, your story"} file="yugo" cover="yugo-cover.jpg"
      cues={[[0,"换一张卡，听方向","Move a card"],[28,"给孩子留一会儿","Time to respond"],[36,"两个苹果","Two apples"],[60,"换家人接着讲","A familiar voice"]]}/>
    <div className="edition-essay">
      <h3>{zh ? "说到「两个」，先停一下。" : "Pause after “two.”"}</h3>
      <div><p>{zh ? "如果孩子答「两个」，大人可以接一句「对，地上有两个苹果」，再把话头交还给孩子。一次只添一点，故事就能往下讲。" : "If a child says “two,” a parent can add “yes, two apples on the ground,” then leave the next turn open. The story grows a little at a time."}</p>
      <p>{zh ? "8 个单元，16 种情境，48 个入口。下面把一个场景拆开看，练习可以从中间开始。" : "Eight units, sixteen situations, forty-eight places to begin. Here are six ways into a single scene. Start anywhere."}</p></div>
    </div>
    <figure className="edition-path">
      <img src={shelf + "yugo-map.png"} alt={zh ? "林间朋友第一单元地图，沿小路串起六个练习入口" : "A trail connecting six activities in the first YuGo unit"} loading="lazy" />
      <figcaption>
        <small>{zh ? "第一单元　/　林间朋友" : "UNIT 01　/　FOREST FRIENDS"}</small>
        <h3>{zh ? "地图上只亮一处" : "One marker at a time"}</h3>
        <p>{zh ? "整张地图留给家长选路。孩子看见的是橙色描边的那张卡。换一个单元，路还是那条路，沿途的故事换了。" : "The map lets a parent choose a path. An orange edge marks the current card. Move to another unit and the path stays familiar while the story changes."}</p>
      </figcaption>
    </figure>
    <section className="edition-steps">
      <div className="edition-sequence">
        <svg viewBox="74 305 431 66" role="img" aria-label={zh ? "苹果从树枝落下，地上从一个苹果变成两个" : "An apple drops from the branch. Now there are two apples on the ground."}>
          <image href={shelf + "yugo-stories.png"} width="516" height="1116" preserveAspectRatio="none" />
        </svg>
        <div>{(zh ? ["先","接着","最后"] : ["First","Then","Finally"]).map(word => <small key={word}>{word}</small>)}</div>
      </div>
      <div role="group" aria-label={zh ? "苹果落地的六种玩法" : "Six ways to play"}>
        {steps.map((s, i) => <button type="button" key={s[0]} aria-pressed={step === i} onClick={() => setStep(i)}><small>0{i+1}</small>{s[zh ? 0 : 1]}</button>)}
      </div>
      <p aria-live="polite">{steps[step][zh ? 2 : 3]}</p>
    </section>
    <a className="edition-poster" href={entry.links[1].url} rel="noreferrer" target="_blank">
      <img src={shelf + "yugo-plate.jpg"} alt={zh ? "语果设计展板" : "YuGo design poster"} loading="lazy" />
      <span>{zh ? "放大看展板" : "Open full poster"} · PDF ↗</span>
    </a>
    <div className="edition-tail"><span>{zh ? "从一张图开始，也可以让家人添下一张。" : "Start with one picture, then let someone else add the next."}</span>
      <ProjectLink className="edition-go" href={entry.links[2].url} target="_blank" rel="noreferrer">{zh ? "试试接着讲" : "Take turns"} ↗</ProjectLink></div>
    <p className="edition-credit">{zh ? "家庭共练设计原型，尚未经过儿童使用测试或临床验证。" : "A family practice prototype. Usability with children and clinical outcomes have yet to be evaluated."}</p>
  </>;
}

function Street({ entry }: { entry: ArchiveEntry }) {
  const zh = useLanguage().language === "zh";
  return <>
    <header className="edition-heading">
      <div><small>03 &nbsp; / &nbsp; STREET STALL &nbsp; · &nbsp; 00:42</small><h2 id="project-detail-title">{zh ? "摊上点事儿" : "Street Stall"}</h2></div>
      <p>{zh ? "我喜欢看煎饼摊的师傅拿铲子挑起一点饼边，往底下瞄一眼。游戏里，你也能这么试火候。" : "My favourite moment at a pancake stall is the quick peek under a lifted edge. In the game, you can check the heat that way too."}</p>
      <Launch entry={entry} />
    </header>
    <Film title={zh ? "摊上点事儿 · 三口锅实机录像" : "Street Stall · Three pans in play"} file="stall" cover="stall-12.jpg"
      cues={[[0,"转一圈，摊面糊","Spread the batter"],[18,"铲子切冷面","Cut the noodles"],[28,"握住锅柄颠锅","Toss the rice"],[38,"收摊对账","Close up shop"]]}/>
    <div className="edition-essay">
      <h3>{zh ? "翻不翻，还能反悔。" : "It’s still possible to let go."}</h3>
      <div><p>{zh ? "按住饼边向上提，饼底露出来一截。这时候松手，它就落回去。手继续往上走，才翻面。把一个「翻面」按钮拆成这两段，才有机会在半路改变主意。" : "Lift the edge and the underside comes into view. Let go and the pancake settles back down. Keep pulling and it flips. Halfway through the gesture, there’s room to change your mind."}</p>
      <p>{zh ? "十七个摊位轮换六十八份客单。也可以不接单，想怎么做怎么做。哪怕烧糊了，照样能卖，客人还会给它起个外号。" : "Seventeen stands rotate through 68 orders. Or cook without a ticket. Even a burnt pancake can be sold. The customer might give it a nickname."}</p></div>
    </div>
    <div className="edition-contact">{[[7,"转腕摊开","Spread the batter"],[22,"斜切兜炒","Cut and stir"],[32,"提腕颠锅","Toss the rice"]].map(([frame,cn,en]) =>
      <figure key={frame}><img src={shelf+"stall-"+frame+".jpg"} loading="lazy" alt="" /><figcaption>00:{String(frame).padStart(2,"0")}　{zh ? cn : en}</figcaption></figure>)}</div>
    <div className="edition-tail"><span>{zh ? "点菜名换摊。小票和账本保存在当前浏览器。" : "Tap the dish to change stands. Your ledger stays in this browser."}</span><Launch entry={entry}/></div>
  </>;
}

export default function StudioCase({ entry }: { entry: ArchiveEntry }) {
  return <article className="edition" data-title={entry.id}>
    {entry.id === "psychologist-cafe" ? <Cafe entry={entry}/> : entry.id === "yugo" ? <YuGo entry={entry}/> : <Street entry={entry}/>}
  </article>;
}
