import { useEffect, useId, useState } from "react";
import "./StudioCase.css";
import "./MotionCase.css";
import { useLanguage } from "../i18n";

const scores = [
  {
    name:["交接","Handoff"], title:["什么时候松手？","When do you let go?"],
    note:["文件从一端移到另一端。先让接收端亮起来，等它托稳了，发送端才松开。试着关掉这段重叠，看看中间那一刻，文件像是归谁管。","A file moves between two devices. The receiving side lights up before the first lets go. Remove that overlap and watch who seems to have the file halfway through."],
    alt:["取消重叠","Remove overlap"], normal:["保留重叠","Overlap"],
    beats:[["靠近","Approach"],["接住","Catch"],["松手","Release"]],
  }, {
    name:["充电","Charge"], title:["看第一眼，和再看一眼。","A first glance, then another."],
    note:["刚插上电时，我想知道有没有接通。过一会儿，我只想知道还剩多少。让四散的光点收拢成一段弧，动作停了，弧的长度还在回答后一个问题。","At first I need to know if the cable connected. A minute later I only want the level. Dots gather into an arc. Its length still answers the second question when the motion is over."],
    alt:["只看电量","Level only"], normal:["从接电开始","Show connection"],
    beats:[["接电","Connect"],["汇聚","Gather"],["静置","Rest"]],
  }, {
    name:["提醒","Reminder"], title:["消息到了，先等一等。","A message can wait."],
    note:["中间的线是手上还没做完的事。消息先在边上留一个点。等这条线走完，再把内容展开。交换一下顺序，留意自己先看向哪里。","The line marks an unfinished task. A message waits at the edge as a dot. It opens when the line is complete. Change the order and notice where your eyes go first."],
    alt:["立即展开","Open at once"], normal:["等任务结束","Wait for a pause"],
    beats:[["进行中","In progress"],["到达","Arrive"],["展开","Open"]],
  },
];
const ease = (n:number, start:number, end:number) => {
  const t = Math.min(1,Math.max(0,(n-start)/(end-start)));
  return t*t*(3-2*t);
};

function Scene({ index, t, alt }: {index:number; t:number; alt:boolean}) {
  const id = useId();
  const left = 1-ease(t,alt ? .2 : .55,alt ? .38 : .8);
  const right = ease(t,alt ? .62 : .22,alt ? .8 : .47);
  const gather = alt ? 1 : ease(t,.08,.76);
  const reveal = ease(t,alt ? .27 : .68,alt ? .53 : .94);
  return <svg viewBox="0 0 600 300" aria-hidden="true">
    <defs>
      <linearGradient id={id+"-ink"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#afa3e0"/><stop offset="1" stopColor="#5c62a7"/></linearGradient>
      <radialGradient id={id+"-sun"} cx="33%" cy="22%" r="80%"><stop stopColor="#fff4cf"/><stop offset=".36" stopColor="#ffb574"/><stop offset="1" stopColor="#de6648"/></radialGradient>
    </defs>
    <g fill="none" stroke="#686385" strokeWidth="1" opacity=".28">
      <path strokeDasharray="2 6" d="M30 150H570M300 22V278"/>
      {[0,1,2,3,4].map(n=><path key={n} d={"M"+(100+n*100)+" 146v8"}/>)}
    </g>
    {index === 0 && <>
      {[left,right].map((weight,i) => <g key={i} transform={"translate("+(i?600:0)+" 0) scale("+(i?-1:1)+" 1)"}>
        <rect x="61" y="47" width="190" height="206" rx="27" fill="#fff" opacity={.24+.52*weight} stroke="#777a9c" />
        <circle cx="156" cy="150" r="67" fill="none" stroke="#8a89bd" strokeDasharray="2 5"/>
        <circle cx="156" cy="150" r={8+weight*24} fill={"url(#"+id+"-ink)"} opacity={.15+.82*weight} />
        <path d={"M156 150C198 191 226 106 "+(165+weight*139)+" 150"} stroke="#8381bc" strokeWidth={3+weight*12} strokeLinecap="round" opacity={weight} fill="none"/>
      </g>)}
      <circle cx={156+288*ease(t,.15,.85)} cy={150-18*Math.sin(Math.PI*t)} r="21" fill={"url(#"+id+"-sun)"} stroke="#fff" strokeWidth="2"/>
    </>}
    {index === 1 && <>
      <circle cx="300" cy="150" r="92" stroke="#c7cadc" strokeWidth="1" fill="none"/>
      {Array.from({length:49},(_,i)=>{
        const a = -Math.PI/2+i/68*Math.PI*2+(1-gather)*1.6;
        const rad = 92+(1-gather)*(38+57*Math.sin(i*13)**2);
        return <circle key={i} cx={300+rad*Math.cos(a)} cy={150+rad*Math.sin(a)} r={i===48?8:3.4}
          opacity={.46+gather*.54} fill={i===48?"#de6648":"#696eac"}/>;
      })}
      <text x="300" y="162" fill="#424871" textAnchor="middle" fontSize="37" opacity={gather}>72%</text>
    </>}
    {index === 2 && <>
      <rect x="93" y="121" width="334" height="58" rx="29" fill="#fff" opacity=".77"/>
      <path d="M122 150H396" stroke="#dfdfed" strokeWidth="10" strokeLinecap="round"/>
      <path d={"M122 150H"+(123+273*ease(t,0,.68))} stroke="#666daf" strokeWidth="10" strokeLinecap="round"/>
      <g transform={"translate("+(484-96*reveal)+" "+(150-78*reveal)+")"} opacity={ease(t,.16,.27)}>
        <rect x={-131*reveal} y={-31*reveal} width={262*reveal} height={62*reveal} rx="12" fill="#fff"/>
        <circle cx={-98*reveal} r="14" fill={"url(#"+id+"-sun)"}/>
        <path d="M-65 -6h149M-65 7h96" strokeWidth="5" strokeLinecap="round" opacity={reveal} stroke="#a6a1c4"/>
      </g>
    </>}
  </svg>;
}

export default function MotionCase() {
  const [index, select] = useState(0);
  const [alt, compare] = useState(false);
  const [at, setAt] = useState(.48);
  const [playing, play] = useState(false);
  const lang = useLanguage().language === "zh" ? 0 : 1;
  const zh = lang === 0;
  const score = scores[index];
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const next = (now:number) => {
      const elapsed = (now-last)/3200;
      last = now;
      setAt(prev => Math.min(1,prev+elapsed));
      frame = requestAnimationFrame(next);
    };
    frame = requestAnimationFrame(next);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(()=>{ if (at >= 1) play(false); }, [at]);

  return <article className="edition motion-sheet" data-title="motion-studies">
    <header><small>04 &nbsp; / &nbsp; MOTION STUDIES</small>
      <h2 id="project-detail-title">{zh ? "动效实验" : "Motion studies"}</h2>
      <p>{zh ? "从横向课题里抽出三个关于时间的问题，用几何图形重新演示。拖动时间轴，或者换个时序试试。" : "Three timing questions from collaborative research, redrawn in simple shapes. Scrub the timeline or try a different sequence."}</p></header>
    <div className="motion-tabs" role="group" aria-label={zh?"实验":"Study"}>
      {scores.map((item,i)=><button type="button" key={i} aria-pressed={index===i} onClick={()=>{
        select(i); compare(false); setAt(.48); play(false);
      }}>0{i+1}　{item.name[lang]}</button>)}
    </div>
    <div className="motion-stage">
      <Scene index={index} t={at} alt={alt} />
      <div className="motion-controller">
        <button type="button" onClick={()=>{if(at>=1)setAt(0); play(!playing)}}>{playing ? (zh?"暂停":"Pause") : (zh?"播放":"Play")}</button>
        <input type="range" min={0} max={1000} value={Math.round(at*1000)} aria-label={zh?"动画进度":"Animation position"}
          aria-valuetext={Math.round(at*100)+"%"} onChange={e=>{play(false); setAt(+e.target.value/1000)}}/>
        <button type="button" onClick={()=>{setAt(0);play(true)}}>{zh?"重播":"Replay"} ↺</button>
      </div>
    </div>
    <div className="motion-tabs motion-tabs--timing">
      {score.beats.map((beat,i)=><button type="button" key={i} onClick={()=>{play(false);setAt([.16,.48,.98][i])}}
        aria-pressed={(at<.33?0:at<.67?1:2)===i}>{beat[lang]}</button>)}
    </div>
    <div className="edition-essay"><h3>{score.title[lang]}</h3>
      <div><p>{score.note[lang]}</p>
        <div className="motion-compare" role="group" aria-label={zh?"对比时序":"Compare timing"}>
          {[score.normal,score.alt].map((v,i)=><button type="button" key={i} aria-pressed={alt===Boolean(i)}
            onClick={()=>{ compare(Boolean(i)); play(false); setAt(index === 1 ? .22 : .5); }}>{v[lang]}</button>)}
        </div>
      </div>
    </div>
  </article>;
}
