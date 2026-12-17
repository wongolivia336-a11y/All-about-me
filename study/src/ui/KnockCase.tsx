import { useEffect, useId, useRef, useState } from "react";
import type { ArchiveEntry } from "../data/library";
import { useLanguage } from "../i18n";
import { ProjectLink } from "./ProjectLink";
import "./KnockCase.css";

const images = "/portfolio/knock-case/";
const repo = "https://github.com/wongolivia336-a11y/knockknock";
const film = repo + "/blob/main/course-materials/knockknock-product-video.mp4";
const source = repo + "/blob/main/src/main.jsx";

function useCaption() {
  const { language } = useLanguage();
  return (zh: string, en: string) => language === "zh" ? zh : en;
}

// The two triangle waves and reply follow the public prototype's Web Audio envelope.
function playPair(ctx: AudioContext) {
  const start = ctx.currentTime;
  for (const [delay, from, to, volume, duration] of [
    [0, 148, 94, .044, .14], [.17, 126, 82, .038, .14], [1.8, 330, 445.5, .04, .32],
  ]) {
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    const at = start + delay;
    tone.type = delay < 1 ? "triangle" : "sine";
    tone.frequency.setValueAtTime(from, at);
    tone.frequency.exponentialRampToValueAtTime(to, at + (delay < 1 ? .11 : duration));
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + (delay < 1 ? .008 : .02));
    gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
    tone.connect(gain).connect(ctx.destination);
    tone.start(at);
    tone.stop(at + duration + .03);
  }
}

// An illustrated section through the box. It shares the response timing with the
// diagram below, and leaves the real Three.js scene in the linked prototype.
function Shell() {
  const id = useId();
  const paint = (name: string) => "url(#" + id + name + ")";
  return <svg viewBox="0 0 480 430" aria-hidden="true" className="kk-shell">
    <defs>
      <linearGradient id={id + "skin"} x2=".88" y2="1">
        <stop stopColor="#fffbef"/><stop offset=".34" stopColor="#ffeee5"/>
        <stop offset=".68" stopColor="#f4d2d0"/><stop offset="1" stopColor="#bcacc4"/>
      </linearGradient>
      <linearGradient id={id + "side"} x2="1" y2=".14">
        <stop stopColor="#a56c76" stopOpacity=".02"/><stop offset=".5" stopColor="#966e85" stopOpacity=".28"/>
        <stop offset="1" stopColor="#887490" stopOpacity=".13"/>
      </linearGradient>
      <linearGradient id={id + "top"} x2="0" y2="1">
        <stop stopColor="#fffdf4"/><stop offset="1" stopColor="#ffeccc" stopOpacity=".18"/>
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
      <circle cx="189" cy="212" r="164" fill={paint("light")} className="kk-glow"/>
      <path d="M68 356Q59 347 59 317L62 92Q62 63 91 55L196 27Q207 24 230 27L400 47" stroke="white" opacity=".75" strokeWidth="3" fill="none"/>
    </g>
    <path d="M41 167Q18 193 39 224M30 150Q-7 195 23 235M450 125Q470 146 451 169M461 114Q486 145 463 181"
      stroke="#dd512c" strokeWidth="3" strokeLinecap="round" fill="none"/>
  </svg>;
}

type Version = "A" | "B";

function useKnock() {
  const [version, setVersion] = useState<Version>("A");
  const [phase, setPhase] = useState<"ready" | "waiting" | "reply" | "done">("ready");
  const [sound, setSound] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const playing = phase === "waiting" || phase === "reply";
  function stopSound() {
    void ctx.current?.close();
    ctx.current = null;
  }
  useEffect(() => stopSound, []);
  useEffect(() => {
    if (!playing) return;
    const reply = window.setTimeout(() => setPhase("reply"), version === "A" ? 680 : 340);
    const done = window.setTimeout(() => setPhase("done"), 2180);
    return () => { window.clearTimeout(reply); window.clearTimeout(done); };
  }, [playing, version]);
  function start(next: Version) {
    if (playing) return;
    setVersion(next);
    setPhase("waiting");
    if (sound) {
      try {
        ctx.current ??= new AudioContext();
        if (ctx.current.state === "suspended") void ctx.current.resume().catch(() => setSound(false));
        playPair(ctx.current);
      } catch {
        setSound(false);
      }
    }
  }
  function toggleSound() {
    if (sound) stopSound();
    setSound(!sound);
  }
  return { version, phase, sound, start, playing, toggleSound };
}

function Sound({ demo }: { demo: ReturnType<typeof useKnock> }) {
  const t = useCaption();
  return <button type="button" className="kk-audio" aria-pressed={demo.sound} onClick={demo.toggleSound}>
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 9H7L13 4V20L7 15H3Z"/>
      <path d={demo.sound ? "M16 8Q20 12 16 16M19 5Q26 12 19 19" : "M16 9L22 15M16 15L22 9"}/>
    </svg>
    {demo.sound ? t("声音已开", "Sound on") : t("静音", "Muted")}
  </button>;
}

function ResponseScore({ demo }: { demo: ReturnType<typeof useKnock> }) {
  const t = useCaption();
  const { version, playing, start, phase } = demo;
  const pulse = version === "A" ? 340 : 170;
  const events = [
    ["0.00", t("第一声叩响", "First knock")],
    ["0.17", t("第二声略低", "Lower knock")],
    ["0.28", t("光收得最紧", "Tightest glow")],
    [version === "A" ? "0.68" : "0.34", t("光开始回涌", "Pulse begins")],
    ["1.80", t("写入记录", "Log entry")],
  ];
  return <section className="kk-score">
    <div className="kk-lede">
      <div>
        <div className="kk-label">02 / {t("回应的节奏", "Response timing")}</div>
        <h3>{t("等多久，才像它在回答？", "When does a light feel like an answer?")}</h3>
      </div>
      <p>{t("第二声比第一声低一点。盒子里的光先收拢，停一停，再慢慢亮起来。敲击声确认动作已经送到，光才是它的回答。",
        "The second knock is pitched a little lower. The light draws in, pauses, then swells. The sound confirms your knock. The light is the box’s turn to speak.")}</p>
    </div>
    <figure className="kk-trace">
      <div className="kk-channels">
        <div>{t("声音", "Audio")}<br/>{t("收拢", "Draw in")}<br/>{t("回应", "Pulse")}</div>
        <div className="kk-tracks">
          <svg viewBox="0 0 900 144" fill="none" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 24H900M0 72H900M0 120H900" stroke="currentColor" opacity=".36"/>
            {[0, 85, 140, pulse, 899].map(x => <path key={x} d={"M" + x + " 0v144"} stroke="currentColor" opacity=".45" strokeDasharray="2 4"/>)}
            <g stroke="#ffe6a6" strokeWidth="2">
              {[0, 85].map(x => <path key={x} transform={"translate(" + x + " 24)"} d="M0 0L4 -18 9 14 15 -10 21 7 29 -5 35 3 40 -2 47 0"/>)}
            </g>
            <path d="M0 72.3L140 54 400 88H900" stroke="#dcc4f6" strokeWidth="2"/>
            <path transform={"translate(" + pulse + " 0)"} d="M0 136C85 119 170 103 255 103S425 119 510 136Z" fill="#ff845e" fillOpacity=".84" stroke="#ffa380" strokeWidth="2"/>
          </svg>
          <i className="kk-playhead"/>
        </div>
        <i className="kk-pilot"/>
      </div>
      <ol>{events.map(([time, label]) => <li key={time}><b>{time} s</b>{label}</li>)}</ol>
      <figcaption>{t("秒数取自网页程序设定。第 1.80 秒播放回音并更新记录。",
        "At 1.80 s the web prototype plays a reply and updates the log.")}{" "}
        <a href={source + "#L970-L1014"} target="_blank" rel="noreferrer">{t("光场时序源码", "Light timing in the source")} ↗</a>
      </figcaption>
    </figure>
    <div className="kk-compare">
      <div className="kk-options">
        {(["A", "B"] as const).map(v => <button key={v} type="button" aria-pressed={v === version}
          aria-disabled={playing} onClick={() => start(v)}>
          <span aria-hidden="true">{v === version && playing ? "⋯" : "▶"}</span>
          {v === "A" ? t("A 原型", "A Original") : t("B 试验", "B Trial")}
        </button>)}
        <Sound demo={demo}/>
      </div>
      <div className="kk-playstatus" aria-live="polite">
        {phase === "ready" ? t("任选一版播放", "Play either version") :
          version + " / " + (phase === "done" ? t("可以重放", "Replay") : phase === "waiting" ? t("敲两下", "Two knocks") : t("光在回应", "Light returns"))}
      </div>
    </div>
    <p className="kk-test">{t("把回应提前到 0.34 秒，听起来会像按开关吗？这里的 B 版只把光的脉冲提前，声音和峰值保持一致。下一轮想让两组人按相反顺序体验，先听他们描述刚才发生了什么，再问为什么想重敲。",
      "Would an earlier pulse feel like flipping a switch? Trial B starts the pulse at 0.34 s with the same sound and peak strength. In the next test I’d reverse the order for half the group, ask what happened, then ask what made them want to knock again.")}</p>
  </section>;
}

function Gestures() {
  const t = useCaption();
  const rows = [
    ["knock-hand", t("敲两下", "Knock twice"), t("收拢，再扩散", "Contract, then spread"), t("两声木质轻叩", "Two wooden taps"), "1.80", t("熟悉的敲击有了回应", "A familiar knock gets a reply")],
    ["wait-hourglass", t("等一会儿", "Wait"), t("光自己游移", "Drift on its own"), t("纸面窸窣", "Rustling paper"), "2.40", t("等到它回答", "I waited for an answer")],
    ["gentle-touch", t("轻轻碰", "Touch"), t("聚到指尖，散开", "Pool at the fingertip"), t("更轻的双叩", "Two softer taps"), "0.55", t("手指靠近过", "A finger came close")],
    ["listening-ear", t("听听看", "Listen"), t("一次柔和起伏", "A slow pulse"), t("低低的回响", "A low echo"), "1.55", t("听见一声回响", "I heard an echo")],
  ];
  return <section className="kk-inputs">
    <div className="kk-lede">
      <div>
        <div className="kk-label">03 / {t("动作与反馈", "Gesture study")}</div>
        <h3>{t("连等待都算一次照料", "Waiting counts, too")}</h3>
      </div>
      <p>{t("靠近方盒，很难一眼知道从哪里开始。我们把四个动作摆在盒子下方。等一会儿也有自己的入口、声音和记录。",
        "A closed box gives few clues about where to begin. We put four gestures beneath it. Even waiting has its own button, sound and entry in the log.")}</p>
    </div>
    <div className="kk-matrix">
      <div className="kk-row kk-columns" aria-hidden="true">
        <span>{t("动作", "Input")}</span><span>{t("光场", "Light")}</span><span>{t("声音", "Sound")}</span>
        <span>{t("写入时间", "Log at")}</span><span>{t("记录文案", "Log entry")}</span>
      </div>
      {rows.map(([icon, action, light, sound, time, note]) => <div key={icon} className="kk-row">
        <strong><img src={images + icon + ".webp"} alt="" loading="lazy"/>{action}</strong>
        <span>{light}</span><span>{sound}</span>
        <span>{time} s</span><span>{note}</span>
      </div>)}
    </div>
    <div className="kk-touch">
      <div>
        <h4>{t("想翻页，怎么摸到了它？", "A scroll or a tap?")}</h4>
        <p>{t("早期网页在手指按下时就记一次触摸。走查时遇到了一个问题，想往下翻页，也可能被盒子当成一次安抚。",
          "The early build counted a touch on contact. A walkthrough exposed a problem. Trying to scroll past the box could count as a gesture of care.")}</p>
        <p>{t("现在先等手指移动。位移超过 7 像素，就按方向分流。只有按下、抬起都在盒面上，且没有拖动或滚动，才记作轻触。",
          "Now the scene waits. Beyond 7 pixels, direction decides what moves. A tap counts only when the finger lands and lifts on the box without dragging or scrolling.")}</p>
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
        <figcaption><a href={source + "#L846-L920"} target="_blank" rel="noreferrer">{t("手机端手势判定 · 查看源码", "Touch handling · Source")} ↗</a></figcaption>
      </figure>
    </div>
  </section>;
}

function Records() {
  const t = useCaption();
  const screens = [
    ["full", t("今天的盒子", "Today"), t("先看它今天留下了什么。", "See what the box left today.")],
    ["notes", t("记录", "Log"), t("按光线、声音或靠近回看。", "Look back by light, sound or touch.")],
    ["arch", t("盒群岛", "Islands"), t("把一段动静寄给另一只盒子。", "Send a sound to another box.")],
  ];
  return <section className="kk-records">
    <div className="kk-lede">
      <div>
        <div className="kk-label">04 / {t("手机界面原型", "App prototype")}</div>
        <h3>{t("它好奇，还是慢热？", "Curious, or just shy?")}</h3>
      </div>
      <p>{t("同一次敲击，既能支持「探索型」，也能支持「好奇」。后来伸手去碰，光先停了一下才挪近，「慢热」又说得通了。点开性格档案，可以逐条回看这些猜测的来由。",
        "One knock can suggest an explorer or a curious companion. Reach out later and the light hesitates before coming closer. Maybe it’s shy, too. Each guess in the profile links back to the entries that support it.")}</p>
    </div>
    <div className="kk-phones">
      {screens.map(([file, title, caption], i) => <figure key={file}>
        <a className="kk-enlarge" href={images + "app-" + file + ".webp"} target="_blank" rel="noreferrer"
          aria-label={t("在新窗口查看原图 · ", "Open full-size screenshot in a new tab · ") + title}>
          <img loading="lazy" src={images + "app-" + file + ".webp"} width="352" height="696" alt={t("在线原型截图 · ", "Live prototype screenshot · ") + title}/>
          <span aria-hidden="true">↗</span>
        </a>
        <figcaption><strong><span>0{i + 1}</span>{title}</strong>{caption}</figcaption>
      </figure>)}
    </div>
    <div className="kk-mail">
      <div aria-hidden="true">
        <img src={images + "island-marker.webp"} alt="" loading="lazy"/>
        <svg viewBox="0 0 230 86" fill="none"><path d="M2 77C44 69 81 14 122 35C157 54 106 72 110 39C115 8 177 0 222 21" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 5"/><path d="M210 8L224 22L203 26" stroke="currentColor" strokeWidth="2"/></svg>
        <img src={images + "island-postcard.webp"} alt="" loading="lazy"/>
      </div>
      <div>
        <h4>{t("从一只盒子，寄到另一只。", "From one box to another.")}</h4>
        <p>{t("在盒群岛，打开一封匿名来访，听一小段声音，再寄回两下轻敲。离开后，回信可以晚一点到。来访和回信都是网页里的模拟内容，相处记录和收藏只保存在当前浏览器。",
          "Open an anonymous visit on the islands, listen to a short sound, and send back two taps. The reply can arrive later. Visits and replies are simulated. The log and saved postcards stay in this browser.")}</p>
      </div>
    </div>
  </section>;
}

export function KnockCase({ entry }: { entry: ArchiveEntry }) {
  const t = useCaption();
  const demo = useKnock();
  const { playing, version, phase } = demo;
  const frames = [
    ["24", t("灯笼藏进纸箱", "A lantern inside a carton")],
    ["52", t("光跟着手指靠近", "Light follows a fingertip")],
    ["76", t("用动物联想不同的回应", "Imagining different responses")],
  ];
  const status = phase === "ready" ? t("试着敲两下", "Knock twice") :
    phase === "waiting" ? t("它停了一下…", "A short pause…") :
    phase === "reply" ? t("光回来了", "The light returns") : t("再敲两下", "Knock again");
  return <article className="kk-case" data-playing={playing} data-version={version} data-phase={phase}>
    <header className="kk-cover">
      <div className="kk-running">
        <span>{t("陪伴机器人概念 / 小组课程设计", "Companion robot concept / Team project")}</span>
        <span>02 — {entry.year}</span>
      </div>
      <div className="kk-opener">
        <div>
          <h2 id="project-detail-title" aria-label={entry.title}>KNOCK<br/><span>KNOCK</span></h2>
          <p>{t("如果一直看不见盒子里的它，你还愿意每天来敲两下吗？", "If you never saw what lived inside, would you still come back to knock tomorrow?")}</p>
          <ProjectLink href={entry.links[0].url} target="_blank" rel="noreferrer" className="kk-cta">
            {t("打开 3D 交互原型", "Try the 3D prototype")} <span aria-hidden="true">↗</span>
          </ProjectLink>
        </div>
        <div className="kk-scene">
          <button type="button" className="kk-tap" onClick={() => demo.start("A")} aria-disabled={playing} aria-label={t("播放敲两下的光声示意", "Play the illustrated knock response")}>
            <Shell/>
            <img src={images + "knock-hand.webp"} alt="" width="350" height="320"/>
            <span aria-live="polite">{status}</span>
          </button>
          <div className="kk-scene-tools">
            <small>{t("光声示意", "Illustrated response")}</small>
            <Sound demo={demo}/>
          </div>
        </div>
      </div>
    </header>
    <section className="kk-concept">
      <div className="kk-lede">
        <div>
          <div className="kk-label">01 / {t("造型推演", "Form study")}</div>
          <h3>{t("把灯笼留在盒子里", "Leaving the lantern inside")}</h3>
        </div>
        <p>{t("课程短片里，我们把一盏会发光的纸灯笼放进纸箱。它可以像猫一样停顿，也可以像狗一样热情地靠近。画上耳朵和尾巴，观众很快就能认出它，可也少了自己猜的机会。",
          "In our concept film we put a paper lantern inside a carton. It could hesitate like a cat or rush over like a dog. Ears and a tail made the animal easy to recognise, leaving little room to imagine who was there.")}</p>
      </div>
      <div className="kk-film">
        {frames.map(([time, caption]) => <figure key={time}>
          <img src={images + time + ".webp"} width="852" height="478" loading="lazy" alt={caption}/>
          <figcaption>{Number(time) < 60 ? "00:" + time : "01:16"}</figcaption>
        </figure>)}
      </div>
      <div className="kk-credit">
        <span>{t("早期概念短片截帧", "Frames from the concept film")}</span>
        <a href={film} target="_blank" rel="noreferrer">{t("观看短片", "Watch film")} · 01:40 ↗</a>
      </div>
      <div className="kk-revision">
        <figure><img src={images + "hit.webp"} width="800" height="612" loading="lazy" alt={t("在线网页截图，敲击贴纸在方盒旁出现，界面显示「它停了一下」。", "Web prototype showing the hand beside the box and the message ‘It paused.’")}/></figure>
        <div>
          <span className="kk-aside">{t("如果纸箱一直不开呢？", "What if the lid stayed shut?")}</span>
          <h4>{t("最后连盖子也拿掉了。", "Even the lid went.")}</h4>
          <p>{t("到了网页原型，纸箱和灯笼合成了一只圆角方盒。盒身没有开缝，声音里也听不出是哪种动物。我们留下触点附近的暖光和两声轻叩，让人从下一次回应里认识它。",
            "In the web prototype the carton and lantern became a single rounded shell. There’s no seam to open and no animal call to recognise. A warm spot near your hand and a pair of taps invite you to try again.")}</p>
          <small>{t("网页实录截图 / 敲击后", "Live web capture / After the knock")}</small>
        </div>
      </div>
    </section>
    <ResponseScore demo={demo}/>
    <Gestures/>
    <Records/>
    <footer className="kk-foot">
      <div>{t("产品整合创新设计 · 网页与 App 界面原型", "Integrated product design · Web and app prototype")}<br/>Three.js / GLSL / Web Audio</div>
      <nav aria-label={t("项目链接", "Project links")}>
        <ProjectLink href={entry.links[0].url} target="_blank" rel="noreferrer">{t("进入原型", "Prototype")} ↗</ProjectLink>
        <a href={repo + "/blob/main/docs/project-story.md"} target="_blank" rel="noreferrer">{t("项目故事", "Story")} ↗</a>
        <a href={entry.links[1].url} target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>
    </footer>
  </article>;
}
