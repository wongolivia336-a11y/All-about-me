import { useRef, useState } from "react";
import { useLanguage } from "../i18n";
import "./StudioCase.css";
import "./MotionCase.css";

const base = "/portfolio/editions/motion/";
type Cue = [second: number, zh: string, en: string];
type Film = { id: string; duration: number; name: string[]; medium: string[]; note: string[]; frames: Cue[] };
const films: Film[] = [
  {
    id: "echo", duration: 40,
    name: ["呼应", "Echo"],
    medium: ["多设备设计语言", "Motion across devices"],
    note: [
      "递东西给别人，我总要等对方接稳了再松手。我把这点停顿留在手机和手表之间。停在 33.54 秒，蓝点已经有人接了，另一头还没松手。",
      "When I pass you something, for an instant we’re both holding it. I kept that pause between the phone and the watch. Slow it down at 33 seconds. The watch has caught the blue dot and the phone still hasn’t let go.",
    ],
    frames: [[1.42,"起势","First pulse"],[9.38,"图标","Icons"],[12.67,"回握","Press"],[22.91,"声纹","Sound"],[33.54,"交接","Handoff"]],
  }, {
    id: "flight", duration: 14.7,
    name: ["循光而栖", "Following the light"],
    medium: ["充电交互原型 · 模拟电量", "Charging prototype · Simulated levels"],
    note: [
      "我给这只燕子找了两个落脚的地方。亮着屏，桌面还要用，它就缩到右上角去。熄了屏，它停在光弧的尽头。离整圈还差多远，离充满就还差多少。",
      "I gave the swallow two places to land. On the home screen it tucks into the battery icon, out of the way. On the sleeping phone it rests at the tip of the arc. The gap in the circle is how much charge is left to go.",
    ],
    frames: [[0.6,"桌面","Home"],[2.6,"展翼","Wingspan"],[4.8,"收起","Fold"],[8.16,"息屏","At rest"],[10.73,"充满","Full"]],
  }, {
    id: "wish", duration: 32,
    name: ["心愿", "A wish"],
    medium: ["跨端叙事 · 九幕概念短片", "A concept film in nine scenes"],
    note: [
      "「这阵子回家，总顾着看手机。想和妈妈一起看完《海街日记》。」写信的人只圈了后半句。纸烧尽以后，手表记得留出一个晚上。到了客厅，电视只收到片名。",
      "“Lately, I keep looking at my phone when I’m home. I’d like to finish watching Our Little Sister with Mum.” The writer circles only the second sentence. The letter burns away. The watch finds a free evening. Only the title reaches the TV.",
    ],
    frames: [[1.85,"许愿","Wish"],[11.93,"圈选","Circle"],[13.68,"焚信","Embers"],[21.35,"提醒","Nudge"],[29.62,"回信","Reply"]],
  },
];

function clock(seconds: number) {
  const whole = Math.round(seconds);
  return String(Math.floor(whole / 60)).padStart(2, "0") + ":" + String(whole % 60).padStart(2, "0");
}

function PlayIcon() {
  return <svg width="18" height="18" aria-hidden="true" viewBox="0 0 18 18">
    <path fill="currentColor" d="M4 3.7a1 1 0 0 1 1.5-.86l10 5.3a1 1 0 0 1 0 1.72l-10 5.3A1 1 0 0 1 4 14.3z"/>
  </svg>;
}

export default function MotionCase() {
  const zh = useLanguage().language === "zh";
  const lang = zh ? 0 : 1;
  const player = useRef<HTMLVideoElement>(null);
  const [current, setCurrent] = useState(0);
  const [view, setView] = useState<"poster" | "film" | "frame">("poster");
  const [playing, setPlaying] = useState(false);
  const [continuous, setContinuous] = useState(false);
  const [half, setHalf] = useState(false);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false);
  const film = films[current];
  const file = (i: number) => base + films[i].id + ".mp4";
  const title = film.name[lang];
  const revealPlayer = (el: HTMLVideoElement) => {
    const bounds = el.getBoundingClientRect();
    const bar = el.closest("#theme-panel")?.querySelector(".archive__project-toolbar");
    if (bar && bounds.top < bar.getBoundingClientRect().bottom) {
      el.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  };
  const startFilm = (i: number, autoAdvance = false) => {
    const el = player.current;
    if (!el) return;
    if (i === current && playing) { el.pause(); return; }
    if (!autoAdvance) revealPlayer(el);
    if (el.getAttribute("src") !== file(i) || failed) {
      setCurrent(i);
      setTime(0);
      setFailed(false);
      el.src = file(i);
    }
    setView("film");
    // Keep playback in the selection gesture, including on mobile browsers.
    void el.play().catch(error => {
      if (error.name === "NotAllowedError") setView("poster");
      else if (error.name !== "AbortError") setFailed(true);
    });
  };
  const freeze = (at: number) => {
    const el = player.current;
    if (!el) return;
    el.pause();
    revealPlayer(el);
    if (!el.hasAttribute("src")) el.src = file(current);
    setView("frame");
    if (el.readyState === 0) el.preload = "auto";
    el.currentTime = at;
    setTime(at);
  };
  const toggleSpeed = () => {
    const el = player.current;
    if (!el) return;
    el.defaultPlaybackRate = el.playbackRate = half ? 1 : 0.5;
    setHalf(!half);
  };
  return (
    <article className="edition motion-sheet" data-title="motion-studies" data-film={film.id}>
      <header className="motion-mast">
        <div>
          <small>04　/　MOTION STUDIES</small>
          <h2 id="project-detail-title">{zh ? "动效实验" : "Motion studies"}</h2>
        </div>
        <div className="motion-mode">
          <time>{zh ? "3 部短片" : "3 films"}　/　{clock(films.reduce((sum,f) => sum + f.duration,0))}</time>
          <button type="button" role="switch" aria-checked={continuous} onClick={() => setContinuous(!continuous)}>
            {zh ? "连播" : "Auto-next"}<span aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="motion-theater">
        <div className="motion-screen">
          <video ref={player} playsInline preload="none" controls={view === "film"}
            poster={base + film.id + ".jpg"} aria-label={title}
            onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onRateChange={event => setHalf(event.currentTarget.playbackRate === 0.5)}
            onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
            onError={() => { setFailed(true); setPlaying(false); }}
            onEnded={() => {
              setPlaying(false);
              if (continuous && current + 1 < films.length) startFilm(current + 1, true);
            }}>
            {!zh && <track key={film.id} kind="subtitles" label="English" srcLang="en" default
              src={base + film.id + ".en.vtt"} />}
          </video>
          {failed ? <a className="motion-recover" href={file(current)}>{zh ? "打开视频文件" : "Open film"} ↗</a>
            : view !== "film" && (
              <button className={"motion-start" + (view === "frame" ? " motion-resume" : "")} type="button"
                aria-label={(zh ? "播放" : "Play ") + title} onClick={() => startFilm(current)}>
                <span><PlayIcon/>{view === "poster" && (zh ? "播放" : "Play")}</span>
              </button>
            )}
        </div>
        <div className="motion-program" role="group" aria-label={zh ? "片单" : "Films"}>
          {films.map((item,i) => (
            <button type="button" key={item.id} aria-current={current === i ? "true" : undefined}
              onClick={() => startFilm(i)}
              aria-label={(current === i && playing ? (zh ? "暂停" : "Pause ") : (zh ? "播放短片 " : "Play film ")) + item.name[lang]}>
              <span className="motion-cover"><img src={base + item.id + "-tab.jpg"} alt=""/>
                {playing && current === i && <span aria-hidden="true">Ⅱ</span>}
              </span>
              <span className="motion-name">{item.name[lang]}<time>0{i + 1}　/　{clock(item.duration)}</time></span>
            </button>
          ))}
        </div>
      </div>
      <div className="motion-caption" aria-live="polite">
        <div><small>{film.medium[lang]}</small><h3>{title}</h3></div>
        <p>{film.note[lang]}</p>
      </div>
      <div className="motion-inspect">
        <div className="motion-frame-head">
          <strong>{zh ? "点击画面定格" : "Freeze frame"}</strong>
          <button type="button" aria-pressed={half} onClick={toggleSpeed}>
            {zh ? "半速" : "Slow"}　0.5×
          </button>
          <button type="button" onClick={() => startFilm(current)}>
            {playing ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play")}
            {playing ? <span aria-hidden="true">Ⅱ</span> : <PlayIcon/>}
          </button>
        </div>
        <div className="motion-strip" role="group" aria-label={zh ? "关键帧" : "Key frames"}>
          {film.frames.map(([at,cn,en], i) => (
            <button type="button" key={film.id + i}
              aria-current={view !== "poster" && time >= at - .04 && time < (film.frames[i+1]?.[0] ?? Infinity) - .04 ? "step" : undefined}
              onClick={() => freeze(at)}>
              <img src={base + film.id + "-" + i + ".jpg"} decoding="async" alt="" />
              <span>{zh ? cn : en}<time>{at.toFixed(2)}s</time></span>
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}