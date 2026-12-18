import { useEffect, useRef, useState } from "react";
import type { ArchiveEntry } from "../data/library";
import { useLanguage } from "../i18n";
import { ProjectLink } from "./ProjectLink";
import "./PeekabooCase.css";

const base = "/portfolio/editions/peekaboo/";
// A05 uses 1-based frames at 24 fps. Keep the exact cut when returning to the film.
const leaves = [
  [16, "橘色拖鞋踩在粉笔线上。", "Orange sandals on the chalk line."],
  [298, "水槽后面，还有时间拆一颗糖。", "Behind the sink, just enough time to unwrap a sweet."],
  [653, "孔兆年先跑到，回过头来等我。", "Kong Zhaonian gets there first. He looks back and waits."],
  [982, "这一次，换个高一点的地方。", "Somewhere a little higher this time."],
  [1255, "把膝盖也收进来。", "Tuck in the knees, too."],
  [1830, "从孔兆年站的地方往上看。", "Looking up from where Kong Zhaonian stands."],
  [1979, "现在呢？", "How about now?"],
  [2736, "粉笔线还在。", "The chalk line is still there."],
] as const;
const two = (n: number) => String(n).padStart(2, "0");
const clock = (s: number) => two(Math.floor(s / 60)) + ":" + two(Math.floor(s % 60));
const imageAt = (index: number) => base + "A" + String(leaves[index][0]).padStart(4, "0") + ".webp";
const Play = () => <svg width="13" height="14" viewBox="0 0 13 14" aria-hidden="true"><path d="M1 2Q1 0 3 1L12 6Q13 7 12 8L3 13Q1 14 1 12Z" fill="currentColor"/></svg>;

function useWords() {
  const { language } = useLanguage();
  return (zh: string, en: string) => language === "zh" ? zh : en;
}

type Start = (seconds: number) => void;

function FrameBook({ play }: { play: Start }) {
  const t = useWords();
  const [at, set] = useState(5);
  const [frame, zh, en] = leaves[at];
  const seconds = (frame - 1) / 24;
  const turn = (by: number) => set(i => (i + by + leaves.length) % leaves.length);
  const label = t("下一页", "Next page");
  return <section className="pb-book">
    <div className="pb-notes">
      <div className="pb-label"><i className="pb-object pb-notebook" />{t("改编手记", "Adaptation notes")}</div>
      <h3>{t("他回过一次头。", "Once, he looked back.")}</h3>
      <p>{t("读袁哲生的时候，我一直在想，躲得那么好，后来怎么又怕人找不到了。", "Reading Yuan Zhesheng, I kept wondering at what point you start to worry that you’ve hidden too well.")}</p>
      <p>{t("我把捉迷藏拍了两遍。头一回，孔兆年跑得快，先到了粉笔线。他停下来，朝我点了一下头。", "I filmed two rounds of hide-and-seek. In the first, Kong Zhaonian beats me to the chalk line. He stops and gives me a little nod.")}</p>
      <p>{t("第二回，我坐在树上，连他的发旋都看得见。", "The next time, from up in the tree, I can see the little swirl of hair on his head.")}</p>
      <p className="pb-script">{t("我等他再点一次头。", "I wait for him to nod again.")}</p>
    </div>
    <div className="pb-leaf" role="group" aria-label={t("八张原帧，方向键翻页", "Eight stills. Turn with arrow keys.")}
      onKeyDown={e => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        e.stopPropagation();
        turn(e.key === "ArrowRight" ? 1 : -1);
      }}>
      <div className="pb-leafnav">
        <button type="button" onClick={() => turn(-1)} aria-label={t("上一页", "Previous page")}>←</button>
        <span>{t("分镜本", "Frame book")}　{two(at + 1)} / 08</span>
        <button type="button" onClick={() => turn(1)} aria-label={label}>→</button>
      </div>
      <button type="button" className="pb-image" onClick={() => at === 6 ? set(5) : turn(1)}
        aria-label={at === 6 ? t("翻回第六页", "Back to page six") : label}>
        <img src={imageAt(at)} alt={t(zh, en)} width="896" height="672" loading="lazy"/>
        <span>{at === 5 ? t("再看一眼 →", "Look again →") : at === 6 ? t("← 翻回去", "← Look back") : t("翻页 →", "Turn →")}</span>
      </button>
      <div className="pb-caption">
        <span aria-live="polite" aria-atomic="true"><span className="sr-only">{at + 1} / 8 </span>{t(zh,en)}</span>
        <button type="button" className="pb-jump" onClick={() => play(seconds)} aria-label={t("从这里看起 ", "Watch from ") + clock(seconds)}><Play/>{clock(seconds)}</button>
      </div>
      <div className="pb-strip">
        {leaves.map(([id, cn, english], i) =>
          <button key={id} type="button" aria-pressed={i === at} aria-label={two(i+1) + " " + t(cn, english)} onClick={() => set(i)}>
            <img width="896" height="672" src={imageAt(i)} alt="" loading="lazy" />
          </button>)}
      </div>
    </div>
  </section>;
}

function Sound({ play }: { play: Start }) {
  const t = useWords();
  return <section className="pb-sound">
    <div className="pb-label"><i className="pb-object pb-shoes"/>{t("视线和声音", "Sight & sound")}</div>
    <div className="pb-pair">
      <h3>{t("钢琴在这里停了。", "The piano falls quiet.")}</h3>
      <p>{t("第六页和第七页，我在 Blender 里用的是同一个机位，和孔兆年的眼睛齐平。两幅画面中间，切回树上的男孩。他放下脚，白鞋刚好露在叶子外面。钢琴停了约半分钟。等它再响，天已经黑了。", "For pages six and seven I placed the camera in Blender at Kong’s eye level. Between the two views I let a white shoe slip out of the leaves. The piano rests for about half a minute. By the time it returns, it’s dark.")}</p>
    </div>
    <figure className="pb-score">
      <div className="pb-track" role="img" aria-label={t("成片音轨。约 01:16 至 01:47 是长停顿。", "Film soundtrack. A long pause from about 01:16 to 01:47.")}>
        <span>{t("约 31 秒", "About 31 s")}</span>
      </div>
      <div className="pb-times" aria-hidden="true"><span>00:00</span><span>01:16</span><span>01:47</span><span>02:00</span></div>
      <figcaption>{t("成片音轨，按时间比例绘制", "Waveform of the final film, to scale")}</figcaption>
    </figure>
    <div className="pb-cues">
      {([[74, t("抬头", "Look up")], [82, t("白鞋", "White shoe")], [107, t("天黑以后", "After dark")]] as const).map(([s, name]) =>
        <button type="button" key={s} className="pb-jump" onClick={() => play(s)}><Play/>{clock(s)} <span>{name}</span></button>)}
    </div>
  </section>;
}

export default function PeekabooCase({ entry }: { entry: ArchiveEntry }) {
  const t = useWords();
  const [site, repo] = entry.links;
  const dialog = useRef<HTMLDialogElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [position, remember] = useState(0);
  const [wide, setWide] = useState(false);
  const [failure, failed] = useState(false);
  useEffect(() => {
    const player = film.current;
    return () => player?.pause();
  }, []);
  const expand = async () => {
    if (wide) return setWide(false);
    const v = film.current! as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    try {
      if (document.fullscreenEnabled) await v.requestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      else setWide(true);
    } catch {
      setWide(true);
    }
  };
  const play: Start = seconds => {
    const player = film.current!;
    dialog.current!.showModal();
    player.focus({ preventScroll: true });
    player.currentTime = seconds;
    player.play().catch(() => { if (player.error) failed(true); });
  };
  const close = () => {
    const v = film.current;
    if (!v) return;
    v.pause();
    setWide(false);
    remember(v.ended ? 0 : v.currentTime);
  };
  const music = "https://commons.wikimedia.org/wiki/File:Robert_Schumann_-_scenes_from_childhood,_op._15_-_i._of_foreign_lands_and_peoples.ogg";
  return <article className="pb">
    <header className="pb-cover">
      <div className="pb-titles">
        <div className="pb-kicker">{t("独立动画短片", "Independent animation")}　·　2026</div>
        <h2 id="project-detail-title">
          <img src={base + "peekaboo.svg"} width="522" height="111" alt="PEEKABOO" />
          <span lang="zh-CN">寂寞的游戏</span>
        </h2>
        <p>{t("捉迷藏，最后一个人", "How long does the last child")}<br/>{t("要躲到几时？", "stay in hiding?")}</p>
        <span className="pb-by">{t("编导 · 制作　我与多米", "Written, directed & made by 我与多米")}</span>
      </div>
      <div>
        <button type="button" className="pb-start" onClick={() => play(position)}>
          <img src={base + "wait.webp"} alt="" width="896" height="672" fetchPriority="high"/>
          <span><Play />{position > 0 ? t("继续放映", "Resume") : t("播放短片", "Play film")}　{clock(position || 120)}</span>
        </button>
        <div className="pb-under"><span>{t("开头八秒，请在心里数到十。", "Count to ten in the silent opening.")}</span>
          {position > 0 ? <button type="button" onClick={() => play(0)}>{t("从头看", "Restart")} ↺</button> : <span>4:3　24 fps</span>}
        </div>
      </div>
    </header>
    <div className="pb-creditline">
      <i className="pb-object pb-sweet"/>
      <span>{t("文学灵感　袁哲生《寂寞的游戏》", "Inspired by Yuan Zhesheng’s short story 《寂寞的游戏》")}</span>
      <ProjectLink href={site.url} target="_blank" rel="noreferrer">{t("去原作放映室", "Visit the film website")} ↗</ProjectLink>
    </div>
    <FrameBook play={play}/>
    <Sound play={play}/>
    <section className="pb-count">
      <div className="pb-label">{t("制作手记", "Production notebook")}　/　Blender　·　2,880 {t("帧", "frames")}</div>
      <div className="pb-pair">
        <h3>{t("数到九，换个地方写。", "At nine, the numbers move.")}</h3>
        <p>{t("初剪时，片头有个声音在数数。后来我关掉了这条声轨，想让看的人也跟着默数。我用程序把十个数字各画成一层，放进 Blender 的剪辑里。「9」迟了三帧，刚好跟蒙眼的手一起出现。「10」留了十九帧。", "The first cut counted aloud. I took out the voice to leave the counting to you. I drew ten separate chalk layers in code and timed them in Blender. Moving the nine three frames later put it right beside the boy’s hands on the cut. Ten stays for nineteen frames.")}</p>
      </div>
      <div className="pb-counts">
        {[78, 157, 158, 176].map(n => <button type="button" key={n} onClick={() => play((n - 1) / 24)} aria-label={t("从第 " + n + " 帧看起", "Play from frame " + n)}>
          <img alt="" width="540" height="405" src={base + "count-" + n + ".webp"} loading="lazy"/>
          <span><Play/> F{String(n).padStart(4,"0")}</span>
        </button>)}
      </div>
      <nav><a href={repo.url + "/blob/main/production/experiments/EXP-006-silent-count.md"} target="_blank" rel="noreferrer">{t("粉笔数字与节拍", "Chalk and timing")} ↗</a>
        <a href={repo.url + "/blob/main/production/shotlist-A04.csv"} target="_blank" rel="noreferrer">{t("剪辑表 · 44 镜与两张字卡", "Edit sheet · 44 shots and two titles")} ↗</a>
      </nav>
    </section>
    <section className="pb-paper">
      <ProjectLink className="pb-tree" href={site.url} target="_blank" rel="noreferrer"><img src={base+"tree.webp"} alt={t("点树进入原作放映室", "Open the film website")} loading="lazy" width="780" height="780"/></ProjectLink>
      <div>
        <div className="pb-label"><i className="pb-object pb-flower"/>Tender Uncanny × Naïve Art</div>
        <h3>{t("再回到树下", "Back under the tree")}</h3>
        <p>{t("放映室里，这棵树又长了一回，换了彩铅的笔触。糖果里装故事，凉鞋里藏着片尾的名字。翻开那本绿皮本子，这一回，从树叶到白鞋要等多久，由翻页的人决定。", "On the website, the tree returns in coloured pencil. The sweet holds the story. The sandals hold the credits. Open the green notebook and the wait between the leaves and the white shoe lasts as long as you take to turn the page.")}</p>
        <nav>
          <ProjectLink href={site.url} target="_blank" rel="noreferrer">{t("打开纸上放映室", "Open the paper theatre")} ↗</ProjectLink>
          <a href={site.url + "studio.html"} target="_blank" rel="noreferrer">{t("早期分层实验 · 90 秒", "Early layered study · 90 s")} ↗</a>
        </nav>
      </div>
    </section>
    <footer className="pb-footer">
      <span>{t("舒曼《童年情景》第一首", "Schumann · Kinderszenen, Op. 15, No. 1")}<br/><a href={music} target="_blank" rel="noreferrer">Donald Betts · Courtesy of Musopen ↗</a></span>
      <nav><a href={repo.url} target="_blank" rel="noreferrer">GitHub ↗</a><button type="button" onClick={() => play(0)}><Play/>{t("从头放映", "Play from start")}</button></nav>
    </footer>
    <dialog className={wide ? "pb-cinema pb-wide" : "pb-cinema"} ref={dialog} aria-label={t("寂寞的游戏 · 放映", "PEEKABOO · Screening")}
      onClose={close} onKeyDown={e => e.stopPropagation()}
      onClick={e => { e.stopPropagation(); if(e.target === e.currentTarget) dialog.current?.close(); }}>
      <div>
        <button type="button" onClick={() => dialog.current?.close()}>← {t("回到手记", "Back to notes")}</button>
        <span>PEEKABOO　/　02:00</span>
        <button type="button" onClick={expand}>{wide ? t("还原", "Restore") : t("全屏", "Full screen")} ⛶</button>
      </div>
      <video ref={film} controls playsInline preload="none" src={base + "peekaboo.mp4"}
        aria-label={t("寂寞的游戏，片头八秒无声", "PEEKABOO, first eight seconds silent")}
        onError={() => failed(true)}>
        <track kind="captions" srcLang="zh" label="中文" src={base+"zh.vtt"}/>
        <track kind="captions" srcLang="en" label="English" src={base+"en.vtt"}/>
      </video>
      {failure && <a href={site.url} target="_blank" rel="noreferrer">{t("视频加载失败，去原站放映", "Video unavailable. Play on the film website")} ↗</a>}
    </dialog>
  </article>;
}
