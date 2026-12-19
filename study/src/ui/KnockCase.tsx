import { useEffect, useId, useRef, useState } from "react";
import type { ArchiveEntry } from "../data/library";
import { useLanguage } from "../i18n";
import { ProjectLink } from "./ProjectLink";
import "./KnockCase.css";

const images = "/portfolio/knock-case/";
const repo = "https://github.com/wongolivia336-a11y/knockknock";
const original = repo + "/blob/1f85e1fae00f70db71e305b9c80bdacc88eb11e6/src/main.jsx";

function useCaption() {
  const { language } = useLanguage();
  return (zh: string, en: string) => language === "zh" ? zh : en;
}

type Phase = "ready" | "first" | "wait" | "answered" | "repeating" | "invite" | "joined";
const pairWindow = 2000;
// Match the web prototype's reply on the first visit, before familiarity changes it.
const firstReply = (gap: number) => Math.round(740 + gap * .27);
const sampleGap = 430;

// This short encounter stays in the reader. Only the full prototype has a journal.
function useKnock() {
  const t = useCaption();
  const [phase, setPhase] = useState<Phase>("ready");
  const [gap, setGap] = useState<number | null>(null);
  const [sound, setSound] = useState(false);
  const first = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const ctx = useRef<AudioContext | null>(null);
  const busy = phase === "wait" || phase === "repeating";

  function stopSound() {
    void ctx.current?.close();
    ctx.current = null;
  }
  useEffect(() => () => {
    window.clearTimeout(timer.current);
    stopSound();
  }, []);

  function strike(byBox: boolean, delay = 0) {
    if (!sound) return;
    try {
      const audio = ctx.current ??= new AudioContext();
      if (audio.state === "suspended") void audio.resume().catch(() => setSound(false));
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      const at = audio.currentTime + delay / 1000;
      const length = byBox ? .33 : .14;
      tone.type = byBox ? "sine" : "triangle";
      tone.frequency.setValueAtTime(byBox ? 390 : 239, at);
      tone.frequency.exponentialRampToValueAtTime(byBox ? 350 : 125, at + .09);
      gain.gain.setValueAtTime(.0001, at);
      gain.gain.exponentialRampToValueAtTime(byBox ? .085 : .13, at + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, at + length);
      tone.connect(gain).connect(audio.destination);
      tone.start(at);
      tone.stop(at + length + .02);
    } catch {
      setSound(false);
    }
  }

  function reset() {
    window.clearTimeout(timer.current);
    stopSound();
    setPhase("ready");
    setGap(null);
  }
  function tap() {
    if (busy) return;
    window.clearTimeout(timer.current);
    if (phase === "answered" && gap !== null) {
      strike(true);
      strike(true, gap);
      setPhase("repeating");
      timer.current = window.setTimeout(() => setPhase("invite"), gap);
      return;
    }
    if (phase === "joined") {
      reset();
      return;
    }
    strike(false);
    if (phase === "invite") {
      setPhase("joined");
      return;
    }
    const now = performance.now();
    const interval = Math.max(60, Math.round(now - first.current));
    if (phase === "first" && interval <= pairWindow) {
      setGap(interval);
      const replyDelay = firstReply(interval);
      strike(true, replyDelay);
      setPhase("wait");
      timer.current = window.setTimeout(() => setPhase("answered"), replyDelay);
    } else {
      first.current = now;
      setPhase("first");
      timer.current = window.setTimeout(() => setPhase("ready"), pairWindow);
    }
  }
  function toggleSound() {
    if (sound) stopSound();
    setSound(!sound);
  }
  const status = {
    ready: t("试着敲两下", "Knock twice"),
    first: t("再敲一下", "One more tap"),
    wait: t("等一等…", "Listen…"),
    answered: t("让它先敲 ↻", "Let it start ↻"),
    repeating: t("它在敲…", "It’s knocking…"),
    invite: t("你来接最后一下", "Your turn to answer"),
    joined: t("再玩一回", "Play again"),
  }[phase];
  return { phase, gap, tap, busy, status, reset, sound, toggleSound };
}

function Shell() {
  const id = useId();
  const paint = (name: string) => "url(#" + id + name + ")";
  return <svg viewBox="0 0 480 430" aria-hidden="true" className="kk-shell">
    <defs>
      <linearGradient id={id + "skin"} x2=".88" y2="1">
        <stop stopColor="#fffbf3"/><stop offset=".34" stopColor="#f9f2e5"/>
        <stop offset=".68" stopColor="#eaded5"/><stop offset="1" stopColor="#b8afac"/>
      </linearGradient>
      <linearGradient id={id + "side"} x2="1" y2=".14">
        <stop stopColor="#ae9d8c" stopOpacity=".02"/><stop offset=".5" stopColor="#978b85" stopOpacity=".28"/>
        <stop offset="1" stopColor="#896f5e" stopOpacity=".13"/>
      </linearGradient>
      <linearGradient id={id + "top"} x2="0" y2="1">
        <stop stopColor="#fafbff"/><stop offset="1" stopColor="#c8d3e6" stopOpacity=".18"/>
      </linearGradient>
      <radialGradient id={id + "light"}>
        <stop stopColor="#fffef8"/><stop offset=".19" stopColor="#fff7c1"/>
        <stop offset=".43" stopColor="#ffcf72" stopOpacity=".97"/>
        <stop offset=".67" stopColor="#ff9666" stopOpacity=".73"/>
        <stop offset="1" stopColor="#fe835f" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={id + "shade"}>
        <stop stopColor="#744532" stopOpacity=".34"/><stop offset="1" stopColor="#864323" stopOpacity="0"/>
      </radialGradient>
      <clipPath id={id + "edge"}>
        <path d="M61 86Q62 60 91 52L192 26Q205 23 224 25L403 47Q437 51 437 89V301Q437 335 411 346L321 386Q302 395 281 392L94 370Q58 366 58 331Z"/>
      </clipPath>
    </defs>
    <ellipse cx="249" cy="365" rx="228" ry="53" fill={paint("shade")}/>
    <g clipPath={paint("edge")}>
      <rect x="50" y="22" width="400" height="385" fill={paint("skin")}/>
      <path d="M310 405V132Q310 92 340 82L445 53V405Z" fill={paint("side")}/>
      <path d="M56 57L221 11L436 47L327 82Q307 92 282 89L56 63Z" fill={paint("top")}/>
      <circle cx="244" cy="262" r="198" fill={paint("light")} className="kk-glow"/>
      <path d="M68 356Q59 347 59 317L62 92Q62 63 91 55L196 27Q207 24 230 27L400 47" stroke="white" opacity=".75" strokeWidth="3" fill="none"/>
    </g>
    <path d="M41 167Q18 193 39 224M30 150Q-7 195 23 235M450 125Q470 146 451 169M461 114Q486 145 463 181"
      className="kk-ripple" stroke="#c14c28" strokeWidth="3" strokeLinecap="round" fill="none"/>
  </svg>;
}

function Sound({ demo }: { demo: ReturnType<typeof useKnock> }) {
  const t = useCaption();
  return <button type="button" className="kk-audio" aria-label={t("敲击声", "Knock sound")} aria-pressed={demo.sound} onClick={demo.toggleSound}>
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 9H7L13 4V20L7 15H3Z"/>
      <path d={demo.sound ? "M16 8Q20 12 16 16M19 5Q26 12 19 19" : "M16 9L22 15M16 15L22 9"}/>
    </svg>
    {demo.sound ? t("声音已开", "Sound on") : t("开启声音", "Sound off")}
  </button>;
}

function ResponseScore({ demo }: { demo: ReturnType<typeof useKnock> }) {
  const t = useCaption();
  const gap = demo.gap ?? sampleGap;
  // Keep the first two beats in register. The final tap is open-ended.
  const second = 84 + 426 * gap / (gap + firstReply(gap));
  const third = 510;
  return <section className="kk-score">
    <div className="kk-lede">
      <div>
        <div className="kk-label">02 / {t("一段节奏，两次见面", "One rhythm, two visits")}</div>
        <h3>{t("它连我犹豫的那一下也学了。", "It even picked up my hesitation.")}</h3>
      </div>
      <p>{t("第一版有个「敲两下」的按钮。按一次，程序就替人敲完了，谁来都是同样的两声。我把它拆开，留出一段长短由人决定的空白。下次见面，它带着这段空白先来敲门。",
        "Our first button played both knocks in one click. Everyone sounded the same. I split the pair so the pause belongs to the person knocking. Next time, the box brings that pause back.")}</p>
    </div>
    <figure className="kk-trace">
      <div className="kk-key">
        <span className="kk-person">{t("你", "You")}</span>
        <span className="kk-box">{t("方盒", "Box")}</span>
        <b>{demo.gap === null ? t("示例", "Example") : t("你的间隔", "Your pause")} · {gap} ms</b>
      </div>
      <div className="kk-channels">
        {[false, true].map(returning => <div className="kk-lane" key={String(returning)}>
          <span>{returning ? t("再见面", "Next time") : t("初见", "First visit")}</span>
          <svg viewBox="0 0 620 88" aria-hidden="true" fill="none">
            <path d="M0 44H620" stroke="currentColor" opacity=".28"/>
            <path d={"M84 18V9H" + second + "V18"} stroke="#fdf0d0" opacity=".7" strokeDasharray="2 2"/>
            {[84, second].map((x, i) => <g key={i} transform={"translate(" + x + " 44)"}
              className={returning ? "kk-box" : "kk-person"}>
              <circle r="16" fill="currentColor" opacity=".13"/>
              <path d="M-10 0H-6L-3 -8L0 21L3 -20L6 6L9 0H14" stroke="currentColor" strokeWidth="3"/>
            </g>)}
            {returning ?
              <path d={"M" + (second + 16) + " 44H572"} stroke="#ffb58d" strokeWidth="2" strokeDasharray="3 8"/>
              : <path d={"M" + second + " 62V73H" + third + "V62"} stroke="#fff4dd" opacity=".62" strokeDasharray="2 2"/>}
            <circle cx={returning ? 580 : third} cy="44" r="15" className={returning ? "kk-person" : "kk-box"}
              stroke="currentColor" strokeWidth="2" strokeDasharray={returning ? "4 4" : undefined}
              fill="currentColor" fillOpacity={returning && demo.phase !== "joined" ? 0 : .8}/>
          </svg>
        </div>)}
      </div>
      <figcaption>{t("两秒内敲两下，等它回一声。再点「让它先敲」，它会照原来的间隔敲回来。虚线圈里那一下，留给你。",
        "Knock twice within two seconds and wait for one reply. Choose “Let it start” to hear it borrow your timing. The dotted circle is yours to fill.")}</figcaption>
    </figure>
    <div className="kk-compare">
      <button type="button" className="kk-play" aria-disabled={demo.busy} onClick={demo.tap}>
        <span>{demo.status}</span>
      </button>
      <DemoTools demo={demo}/>
    </div>
    <p className="kk-test">{t("这里把两次见面压缩在同一页。下一轮我想请人把手机翻过去，隔天再来，一次听自己的节奏，一次听别人的。先看谁会伸手接最后一下，再问他们听出了什么。",
      "This page puts two visits side by side. To test the idea, I’d turn the phone face down. A day later I’d try the visitor’s rhythm and someone else’s, in different orders. Would they tap back before I asked what they heard?")}</p>
  </section>;
}

function DemoTools({ demo }: { demo: ReturnType<typeof useKnock> }) {
  const t = useCaption();
  return <div className="kk-scene-tools">
    <button type="button" className="kk-reset" disabled={demo.phase === "ready"} onClick={demo.reset}>
      {t("重来", "Reset")}
    </button>
    <Sound demo={demo}/>
  </div>;
}

function Gestures() {
  const t = useCaption();
  const rows = [
    ["knock-hand", t("敲两下", "Knock twice"), t("等程序敲完两下", "Play a fixed pair"), t("自己敲，留住两声的间隔。", "Tap twice, keeping the pause you choose.")],
    ["wait-hourglass", t("等一会儿", "Wait"), t("点「等一会儿」", "Press Wait"), t("手停下来，光往这边挪。", "Pause and watch the light approach.")],
    ["gentle-touch", t("轻轻碰", "Touch"), t("点一次记一次", "Log every touch"), t("按住，让光在手边多停一会儿。", "Hold to keep the glow nearby.")],
    ["listening-ear", t("听听看", "Listen"), t("听一声预设的回响", "Hear a preset reply"), t("光跟着呼吸忽明忽暗，一长一短。", "Light follows two breaths, one long and one short.")],
  ];
  return <section className="kk-inputs">
    <div className="kk-lede">
      <div>
        <div className="kk-label">03 / {t("手势取舍", "Gesture study")}</div>
        <h3>{t("等一会儿，也得按一下吗？", "Do I need a button to wait?")}</h3>
      </div>
      <p>{t("最初怕大家不知道怎么和方盒打招呼，我在底下排了四个按钮。其中一个写着「等一会儿」。后来想想，手都已经停下来了，何苦再叫人伸一次手。",
        "I worried no one would know how to greet the box, so I put four buttons underneath. One said Wait. If someone had already stopped to listen, why make them reach out again?")}</p>
    </div>
    <table className="kk-matrix">
      <thead><tr>
        <th scope="col">{t("动作", "Gesture")}</th>
        <th scope="col">{t("网页初版", "First build")}</th>
        <th scope="col">{t("这一次", "Revision")}</th>
      </tr></thead>
      <tbody>{rows.map(([icon, action, before, after]) => <tr key={icon}>
        <th scope="row"><strong><img src={images + icon + ".webp"} alt="" loading="lazy"/>{action}</strong></th>
        <td>{before}</td><td>{after}</td>
      </tr>)}</tbody>
    </table>
    <div className="kk-touch">
      <div>
        <h4>{t("想翻页，怎么摸到了它？", "A scroll or a tap?")}</h4>
        <p>{t("早期网页在手指按下时就记一次触摸。走查时遇到了一个问题，想往下翻页，也可能被盒子当成一次安抚。",
          "The early build counted a touch on contact. A walkthrough exposed a problem. Trying to scroll past the box could count as a gesture of care.")}</p>
        <p>{t("那一版里，我给手指留了 7 像素的余地。动得再远些，就看它往哪儿去。横着拖是转动盒子，往下滑是翻页。那次走查也提醒我，偶然经过的手指，别忙着算进相处的次数里。",
          "In that build I allowed seven pixels of play. Beyond that, dragging sideways turned the box and dragging vertically scrolled the page. A passing finger was a poor reason to add a visit to the log.")}</p>
      </div>
      <figure>
        <svg viewBox="0 0 380 222" role="img" aria-label={t("触摸规则示意。纵向翻页，横向转盒，原地抬手记为轻触。", "Gesture diagram. Scroll vertically, turn horizontally or release in place to touch.")}>
          <g fill="none" stroke="#7b6959" strokeWidth="1.15">
            <rect x="34" y="24" width="134" height="175" rx="19"/>
            <path d="M91 32H111M83 191H119"/>
            <rect x="52" y="61" width="98" height="99" rx="15" fill="#f3d2c5" fillOpacity=".7"/>
            <circle cx="101" cy="110" r="17" strokeDasharray="3 3" />
            <path d="M101 130V173M121 110H206M92 176H110M101 38V92" strokeDasharray="3 3"/>
            <path d="M149 48H201M149 173H201" stroke="#a89c92" strokeDasharray="3 3"/>
          </g>
          <g fill="none" stroke="#ba421d" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5">
            <path d="M91 54L101 41L112 56M101 42L101 89M123 110H188L177 101M188 110L177 119"/>
            <circle cx="101" cy="110" r="4" fill="#ba421d"/>
            <path d="M115 124L137 145M130 143L137 145L136 137"/>
          </g>
          <g fill="currentColor" fontSize="15" fontWeight="650">
            <text x="218" y="46">{t("纵向 · 页面滚动", "Vertical · Scroll")}</text>
            <text x="218" y="109">{t("横向 · 转动盒子", "Horizontal · Turn")}</text>
            <text x="218" y="171">{t("抬手 · 轻触", "Release · Touch")}</text>
          </g>
          <g fill="#87533b" fontSize="12">
            <text x="218" y="64">|Δy| ≥ |Δx|</text>
            <text x="218" y="127">|Δx| &gt; |Δy|</text>
            <text x="218" y="189">≤ 7 px</text>
          </g>
        </svg>
        <figcaption><a href={original + "#L846-L920"} target="_blank" rel="noreferrer">{t("早期网页 · 手势判定源码", "Early build · Gesture code")} ↗</a></figcaption>
      </figure>
    </div>
  </section>;
}

function Records() {
  const t = useCaption();
  const [index, select] = useState(0);
  const screens = [
    {
      id: "light", title: t("白天 · 声纹", "Day · Rhythm"),
      alt: t("日光下的方盒和手机首页，敲击的先后与停顿画成同心声纹。", "Daylight on the cube. Concentric rings mark the knocks on the phone."),
      note: t("两下敲得近，圈也挨得近。时间轴上，能分清哪一下是自己敲的。", "The closer the knocks, the closer the rings. The timeline tells you who played each beat."),
    },
    {
      id: "night", title: t("入夜 · 声纹", "Night · Rhythm"),
      alt: t("入夜后的蓝灰色壳面和低亮度的声纹界面。", "The cube in blue-grey light beside a dimmed rhythm screen."),
      note: t("入夜，壳面的颜色冷下来，留一角暖光。手机上的字和声纹留在原来的位置。", "After dark, the shell takes on a cooler tone. A warm corner stays lit. Text and rings keep their places on screen."),
    },
    {
      id: "letter", title: t("捎信 · 小岛", "Post · Island"),
      alt: t("捎信界面，同一个圆里出现海岸、灯塔和小船。", "In the postcard view the same circle frames a coast, a lighthouse and a boat."),
      note: t("想捎信时，同一个圆里多出一段海岸线。海面上的波纹和刚才的声纹，正好连在一起。", "When you send a note, a coastline appears inside the same circle. The rings become ripples around a boat."),
    },
  ];
  const shown = screens[index];
  const url = images + "trace-" + shown.id + ".webp";
  return <section className="kk-records">
    <div className="kk-lede">
      <div>
        <div className="kk-label">04 / {t("过程稿 · 从声纹到小岛", "Earlier study · From sound to shore")}</div>
        <h3>{t("手机知道多少才好？", "How much should the phone say?")}</h3>
      </div>
      <p>{t("旧版手机用一串百分比描述性格。方盒还没来得及动，我倒先给它定了性格。后来我只把听得见的事画出来。那两下隔了多久，谁先敲，谁接了最后一拍。至于它是不是在等你，你自己听。",
        "The first screen assigned percentages to personality traits. I’d given the box a personality before it had a chance to move. Now I draw what you can hear. Who started, the length of the pause, who came in last. You decide whether it was waiting for you.")}</p>
    </div>
    <div role="group" aria-label={t("切换原型截图", "Choose a prototype view")} className="kk-modes">
      {screens.map((screen, i) => <button key={screen.id} type="button" aria-pressed={i === index} onClick={() => select(i)}>
        <small>0{i + 1}</small>{screen.title}
      </button>)}
    </div>
    <figure className="kk-gallery">
      <a href={url} target="_blank" rel="noreferrer" aria-label={t("在新窗口放大 · ", "Enlarge in a new tab · ") + shown.title}>
        <img key={url} src={url} alt={shown.alt} decoding="async" loading="lazy"/>
        <span aria-hidden="true">↗</span>
      </a>
      <figcaption aria-live="polite">{shown.note}</figcaption>
    </figure>
    <div className="kk-mail">
      <div aria-hidden="true">
        <img src={images + "island-marker.webp"} alt="" loading="lazy"/>
        <svg viewBox="0 0 230 86" fill="none"><path d="M2 77C44 69 81 14 122 35C157 54 106 72 110 39C115 8 177 0 222 21" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 5"/><path d="M210 8L224 22L203 26" stroke="currentColor" strokeWidth="2"/></svg>
        <img src={images + "island-postcard.webp"} alt="" loading="lazy"/>
      </div>
      <div>
        <h4>{t("有两声，捎给你。", "Two knocks for you.")}</h4>
        <p>{t("把前两声装进链接，发给朋友。等他有空，打开听一遍，补上一声，再把新链接捎回来。到这儿，方盒才有了一位隔海的邻居。",
          "Send the first two knocks as a link. A friend opens it when they have time, adds a beat and sends a new link back. Now the box has a neighbour across the water.")}</p>
        <small>{t("手记留在本机浏览器。声音明信片里只有起拍角色和节拍间隔，拿到链接的人都能重放。声音在网页里合成，无需录音。",
          "The journal stays in this browser. Sound postcards carry only the opening role and beat intervals. Anyone with the link can replay them. The page makes the sounds without recording audio.")}</small>
      </div>
    </div>
  </section>;
}

function IslandExchange() {
  const t = useCaption();
  const [step, select] = useState(0);
  const pages = [
    {
      name: t("把贴纸带上岛", "Place a sticker"),
      body: t("我把「成长」里的贴纸做成了岛上的小物件。第一次安抚它得到的「掌心」，能放在家门口当路牌。点一下就能放，想挪位置也可以直接拖。",
        "The first time you comfort the box, you collect a palm sticker. I let it become a sign outside the house. Tap a spot to place it, or drag it to a new one."),
      pair: [
        ["growth", t("在成长图鉴里收集「掌心」", "Collect a palm in the album")],
        ["decor", t("把它放在小屋旁的草坡上", "Place it on the grass by the house")],
      ],
    },
    {
      name: t("邀请朋友串门", "Invite a visitor"),
      body: t("发出去的是这一刻的小岛。朋友能碰一碰门口的光团，挑一件礼物，再把来访链接捎回来。坐在身边的朋友接过手机就能玩。",
        "An invitation carries a snapshot of the island. A visitor can greet the glow, choose a gift and send a visit link back. Friends sitting together can simply pass the phone."),
      pair: [
        ["placed", t("岛主发出布置好的小岛", "Share the island as it looks now")],
        ["giving", t("朋友挑了一盏潮汐灯", "A visitor chooses a tide lamp")],
      ],
    },
    {
      name: t("留一盏潮汐灯", "Light the shore"),
      body: t("我把朋友送的灯放在浅滩上，点开「盒子来访」还能找到这次相遇。只有朋友愿意附上自己的小岛时，我才把回访入口放在那条记录里。",
        "A lamp on the shore recalls a visit. A return route appears in the guestbook only when the visitor chooses to share their own island."),
      pair: [
        ["gifts", t("在来访礼物里找到这盏灯", "Find the lamp among gifts")],
        ["night", t("入夜后，它还在浅滩上发光", "After dark, it shines in the shallows")],
      ],
    },
  ];
  const active = pages[step]!;
  return <section className="kk-island-story">
    <div className="kk-label">05 / {t("个人网页延展 · 群岛与成长", "Personal web study · Islands and growth")}</div>
    <h3>{t("朋友来过，岛上会留下什么？", "What stays after a visit?")}</h3>
    <div className="kk-crossing">
      <div className="kk-route">
        <div role="group" aria-label={t("查看串门过程", "Explore the visit")}>
          {pages.map((page,i) => <button key={i} type="button" aria-pressed={i === step} onClick={()=>select(i)}>
            <small>0{i + 1}</small><span>{page.name}</span><span aria-hidden="true">→</span>
          </button>)}
        </div>
        <p aria-live="polite">{active.body}</p>
      </div>
      <div className="kk-island-scenes">
        {pages.map((page, i) => <div key={i} className="kk-island-pair" aria-hidden={i !== step}>
          {page.pair.map(([id, caption]) => <figure key={id}>
            <img src={images + "isle-" + id + ".png"} alt={caption}
              width={id === "giving" ? 692 : 710} height={id === "giving" ? 1158 : 1368}
              loading="lazy" decoding="async"/>
            <figcaption>{caption}</figcaption>
          </figure>)}
        </div>)}
      </div>
    </div>
    <small className="kk-island-note">{t("两台设备间的来访需要手动传递链接。邀请只带匿名岛号和装饰位置，名字与相处手记留在本机。",
      "Visits between devices use links shared by hand. Invitations carry an anonymous island code and decoration positions. Names and journals stay in the browser.")}</small>
  </section>;
}

function ConceptFilm() {
  const t = useCaption();
  const player = useRef<HTMLVideoElement>(null);
  const pending = useRef<number | null>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [chapter, setChapter] = useState(-1);
  const frames = [
    { time: 24, label: "00:24", note: t("灯笼藏进纸箱", "A lantern inside a carton") },
    { time: 52, label: "00:52", note: t("光跟着手指靠近", "Light follows a fingertip") },
    { time: 76, label: "01:16", note: t("用动物联想不同的回应", "Imagining different responses") },
  ];

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !document.fullscreenElement) video.pause();
    });
    observer.observe(video);
    const hide = () => { if (document.hidden) video.pause(); };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      observer.disconnect();
      video.pause();
    };
  }, []);

  function play(time: number) {
    const video = player.current;
    if (!video) return;
    setStarted(true);
    setFailed(false);
    setBlocked(false);
    if (video.error) video.load();
    // A chapter can be the first click, before the browser knows the duration.
    pending.current = video.readyState < 1 ? time : null;
    if (pending.current === null) video.currentTime = time;
    void video.play().catch((error: DOMException) => {
      if (error.name === "NotAllowedError") setBlocked(true);
      else if (error.name !== "AbortError") setFailed(true);
    });
  }

  return <div className="kk-screening">
    <div className="kk-film">
      <div className="kk-player">
        <video ref={player} controls={started && !failed} playsInline preload="none"
          aria-label={t("KNOCK KNOCK 小组概念短片", "KNOCK KNOCK team concept film")}
          poster={images + "52.webp"} src={images + "film.mp4"}
          onLoadedMetadata={event => {
            if (pending.current !== null) event.currentTarget.currentTime = pending.current;
            pending.current = null;
          }}
          onPlaying={() => { setBlocked(false); setFailed(false); }}
          onTimeUpdate={event => {
            const time = event.currentTarget.currentTime;
            setChapter(frames.filter(frame => frame.time <= time).length - 1);
          }}
          onError={() => setFailed(true)}
        />
        {(!started || failed) && <button type="button" className="kk-film-start" onClick={() => {
          play(0);
          player.current?.focus({ preventScroll: true });
        }}>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3.6a1 1 0 0 1 1.5-.87l11 6.4a1 1 0 0 1 0 1.74l-11 6.4A1 1 0 0 1 5 16.4Z"/></svg>
          {failed ? t("重新加载", "Retry") : t("播放短片", "Play film")}
        </button>}
      </div>
      <div className="kk-strip" role="group" aria-label={t("从片段开始播放", "Play from a scene")}>
        {frames.map(({ time, label, note }, index) => <button type="button" key={time}
          title={note} aria-label={t("从 ", "Play from ") + label + " · " + note}
          aria-current={index === chapter ? "step" : undefined} onClick={() => play(time)}>
          <img src={images + time + ".webp"} width="852" height="478" loading="lazy" alt=""/>
          <time dateTime={"PT" + time + "S"}>{label}</time>
        </button>)}
      </div>
    </div>
    <div className="kk-credit">
      <span>{t("小组概念短片", "Team concept film")} · 01:40</span>
      {started ? <button type="button" onClick={() => play(0)}>{t("从头播放", "Play from start")}</button>
        : <span>{t("点选画面，跳到这一幕", "Select a frame to start there")}</span>}
    </div>
    {(failed || blocked) && <p role="status">{failed
      ? t("短片加载失败，请点重新加载。", "The film couldn’t load. Select Retry.")
      : t("请在播放器中按播放键继续。", "Press play in the video to continue.")}</p>}
  </div>;
}

export function KnockCase({ entry }: { entry: ArchiveEntry }) {
  const t = useCaption();
  const demo = useKnock();
  return <article className="kk-case" data-phase={demo.phase}>
    <header className="kk-cover">
      <div className="kk-running">
        <span>{t("Robot with Care · 小组课程设计与网页延展", "Robot with Care · Team project & web study")}</span>
        <span>02 — {entry.year}</span>
      </div>
      <div className="kk-opener">
        <div>
          <h2 id="project-detail-title" aria-label={entry.title}>KNOCK<br/><span>KNOCK</span></h2>
          <p>{t("一只没有五官的陪伴机器人。下一回见面，谁先敲门？", "A companion robot with no face. Next time you meet, who knocks first?")}</p>
          <ProjectLink href={entry.links[0].url} target="_blank" rel="noreferrer" className="kk-cta">
            {t("打开完整原型", "Open the full prototype")} <span aria-hidden="true">↗</span>
          </ProjectLink>
        </div>
        <div className="kk-scene">
          <button type="button" className="kk-tap" onClick={demo.tap} aria-disabled={demo.busy} aria-label={demo.status}>
            <Shell/>
            <img src={images + "knock-hand.webp"} alt="" width="350" height="320"/>
            <span aria-live="polite">{demo.status}</span>
          </button>
          <DemoTools demo={demo}/>
        </div>
      </div>
    </header>
    <section className="kk-concept">
      <div className="kk-lede">
        <div>
          <div className="kk-label">01 / {t("造型推演", "Form study")}</div>
          <h3>{t("把灯笼留在盒子里", "Leaving the lantern inside")}</h3>
        </div>
        <p>{t("在 Robot with Care 课上，我们一直在想，养过一只小动物，后来最想念的是它的模样，还是一起过日子的习惯？短片里，我们把一盏纸灯笼藏进纸箱。猫的迟疑、狗的雀跃，留给光和声音去演。",
          "In Robot with Care, our group wondered what we miss most about a pet. The way it looked, or the little things we did together? In the film we tucked a paper lantern inside a carton. Light and sound played the part of a hesitant cat or an eager dog.")}</p>
      </div>
      <ConceptFilm/>
      <div className="kk-revision">
        <figure><img src={images + "hit.webp"} width="800" height="612" loading="lazy" alt={t("早期网页截图，敲击贴纸在方盒旁出现，界面显示「它停了一下」。", "Early web prototype showing the hand beside the box and the message ‘It paused.’")}/></figure>
        <div>
          <span className="kk-aside">{t("如果纸箱一直不开呢？", "What if the lid stayed shut?")}</span>
          <h4>{t("最后连盖子也拿掉了。", "Even the lid went.")}</h4>
          <p>{t("做网页时，我把纸箱和灯笼合成了一只圆角方盒。留一条缝，人就有理由去找盖子。把缝也拿掉，里面窸窸窣窣一响，手就有了别的去处。可以敲，可以轻轻覆在上面。",
            "For the web version I drew the carton and the lantern as a single rounded cube. A seam would give you a lid to look for. With the seam gone, what do you do when you hear a rustle inside? Knock, perhaps, or rest your hand on it.")}</p>
          <small>{t("网页初版 / 敲击后", "First web version / After the knock")}</small>
        </div>
      </div>
    </section>
    <ResponseScore demo={demo}/>
    <Gestures/>
    <Records/>
    <IslandExchange/>
    <footer className="kk-foot">
      <div>Robot with Care<br/>{t("小组概念短片 · 网页交互延展", "Team concept film · Web interaction study")}</div>
      <nav aria-label={t("项目链接", "Project links")}>
        <ProjectLink href={entry.links[0].url} target="_blank" rel="noreferrer">{t("进入原型", "Prototype")} ↗</ProjectLink>
        <a href={repo + "/tree/codex/knock-studio"} target="_blank" rel="noreferrer">{t("新版源码", "Prototype code")} ↗</a>
        <a href={entry.links[1].url} target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>
    </footer>
  </article>;
}
