import { useState, type PointerEvent } from "react";
import "./QiaopiNotes.css";

// Recounted from the B table. Counts are records, never inferred journeys.
// Each row keeps both endpoints fixed. Blank intermediary fields remain in the total.
const routes = [
  { zh: "新加坡 → 潮安", en: "Singapore → Chao’an", total: 14505, blank: 3637 },
  { zh: "泰国 → 澄海", en: "Thailand → Chenghai", total: 12781, blank: 9483 },
];

const format = (n: number) => n.toLocaleString("en-US");

function Handovers({ zh }: { zh: boolean }) {
  const [selected, select] = useState(0);
  const { total, blank } = routes[selected];
  const share = (100 * blank / total).toFixed(1);
  return <>
    <h3>{zh ? "批局那一栏" : "Who carried the mail?"}</h3>
    <p>{zh ? "起初画地图，知道信从哪里寄来、往哪里去，一条线就画得成。等到要让这条线经过一家批局，笔常常停在半路。" :
      "We could draw an arc on the map as soon as we knew where a letter came from and where it went. When we tried to add the agency that carried it, we often got stuck halfway."}</p>
    <div className="qp-routes" role="group" aria-label={zh ? "选择一组寄收地" : "Select a pair of places"}>
      {routes.map((row, i) => (
        <button type="button" key={row.en} aria-pressed={selected === i} onClick={() => select(i)}>
          <span>{zh ? row.zh : row.en}</span><b>{format(row.total)}</b>
          <span className="qp-strip" aria-hidden="true">
            <i style={{ width: (1 - row.blank / row.total) * 100 + "%" }} />
          </span>
        </button>
      ))}
    </div>
    <div className="qp-route-key" aria-live="polite">
      <span>{zh ? "有批局名" : "Agency named"} <b>{format(total - blank)}</b></span>
      <span>{zh ? "未记或不详" : "Unidentified"} <b>{format(blank)}</b></span>
    </div>
    <p className="qp-marginal" aria-live="polite">{zh
      ? <>这一组有 <strong>{share}%</strong> 的记录，批局一栏空着，或写着「不详」。图里那片斜纹就是它们。</>
      : <>The hatching marks the <strong>{share}%</strong> of records on this route where the agency field is blank or says “unknown”.</>}</p>
  </>;
}

// Raw 批局原文 grouped by 批局主体名 within Singapore → Chao’an only.
const spellings = [
  { prefix: "新嘉坡", count: 1237 },
  { prefix: "新加坡", count: 29 },
  { prefix: "", count: 1 },
];
const combined = spellings.reduce((sum, row) => sum + row.count, 0);

function Agency({ zh }: { zh: boolean }) {
  const [joined, setJoined] = useState(false);
  return <>
    <h3>{zh ? "新嘉坡，新加坡" : "Singapore, spelled two ways"}</h3>
    <p>{zh
      ? "按原文字面分组，万益成就分成了三行。多读一眼，变的其实是前面的地名。"
      : "Sorting by the name as written gives us three rows. Look closely and the only thing that changes is the place name before Wan Yi Cheng."}</p>
    <div className="qp-ledger" data-joined={joined}>
      <div className="qp-ledger__head"><span>{joined ? (zh ? "批局名" : "Agency") : (zh ? "批局原文" : "As written")}</span><span>{zh ? "记录数" : "Records"}</span></div>
      {spellings.map(({ prefix, count }) => (
        <div className="qp-ledger__entry" key={prefix}>
          <span lang="zh"><span>{prefix && <>新<em>{prefix[1]}</em>坡</>}</span><b>万益成</b><span>保家银信</span></span>
          <span>{format(count)}</span>
        </div>
      ))}
      <div className="qp-ledger__sum" aria-hidden={!joined}><b lang="zh">万益成</b><span>{format(combined)}</span></div>
    </div>
    <button type="button" className="qp-merge" onClick={() => setJoined(!joined)}>
      <span aria-hidden="true">{joined ? "↶" : "＋"}</span>
      {joined ? (zh ? "展开三种原文" : "Show all three entries") : (zh ? "合并统计" : "Group by agency")}
    </button>
    <p className="qp-marginal" aria-live="polite">{joined
      ? (zh ? "合在万益成名下，一共 1,267 条。再翻回原文，那个「嘉」字还在。" : "That gives Wan Yi Cheng 1,267 records. Open them again and the old spelling is still there.")
      : (zh ? "前两行只差「嘉」和「加」。再往下看，有一条连地名都省去了。" : "The first two spellings differ by one character, 嘉 or 加. The last entry leaves out Singapore altogether.")}</p>
  </>;
}

// B, cleaned sender/recipient fields 谢树泉 → 谢锦濠. One row per
// year, months as catalogued (no lunar conversion). Negative = inferred year.
// Undated entries stay outside both scales, including 2 partial cyclical dates.
const firstYear = 1948;
const undated = 33;
const months = [
  [-4, -8, -11], [-3], [-6, 8, 10, 11], [7, 3, 6], [8, 11],
  [9, 11, 9, 6, 4, 1], [-5, -1, -6], [12, 2], [-5, 12, 10, 8, -10, 7, 6],
  [5, -5, 4, 1, 3, -6, -2], [11, 9, 8, 9, 12, 10, -1, -5, -4, -3, 1, 7],
  [10, 1, 4, 2, 3, -9, 11, 9, 5, -5, -11, 7, 8], [4, 2], [6, 10, 10, 10, 12],
  [11, 4], [-2, 3], [7, 10], [6], [9], [6, 5], [], [], [8], [], [], [], [8],
];
const years = months.map(row => {
  const dated = row.filter(n => n > 0).length;
  return [dated, row.length - dated];
});

function Rain({ zh }: { zh: boolean }) {
  const [index, point] = useState(1959 - firstYear);
  const [calendar, setCalendar] = useState(true);
  function trace(event: PointerEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const box = event.currentTarget.viewBox.baseVal;
    const x = (event.clientX - bounds.left) * box.width / bounds.width + box.x;
    const column = Math.floor(x / 10);
    if (column >= 0 && column < years.length) point(column);
  }

  const year = firstYear + index;
  const [read, inferred] = years[index];
  const label = zh ? `${year} 年，年份可读 ${read} 条，推定 ${inferred} 条` : `${year}, ${read} dated, ${inferred} inferred`;
  const t = (cn: string, en: string) => zh ? cn : en;
  return <div className="qp-rain">
    <div className="qp-rain-switch" role="group" aria-label={t("排列雨滴", "Arrange the drops")}>
      <button type="button" aria-pressed={calendar} onClick={() => setCalendar(true)}>{t("按年月排", "By month")}</button>
      <button type="button" aria-pressed={!calendar} onClick={() => setCalendar(false)}>{t("按寄收人排", "By correspondent")}</button>
    </div>
    <div className="qp-rain__readout" aria-hidden="true">
      <b>{year}</b><span>{t("可读", "Dated")} {read}</span><span>{t("推定", "Inferred")} {inferred}</span>
    </div>
    <svg viewBox="-16 -3 351 151" aria-hidden="true" onPointerDown={trace} onPointerMove={trace}>
      <rect x={index * 10} width="10" height="133" fill="#a6472a" opacity=".13" />
      {calendar && Array.from({ length: 12 }, (_, i) =>
        <g key={i} transform={`translate(0 ${6 + i * 11})`}>
          <path d="M0 0H270" stroke="#ded4ca" strokeWidth=".45" strokeDasharray="1 2" />
          <text x="-3" y="2.5" textAnchor="end" fontSize="7" fill="#635b4f">{i + 1}</text>
        </g>)}
      {months.map((row, i) => (
        <g key={i} transform={`translate(${5 + i * 10} 0)`}>
          {row.map((m, j) => {
            const sameMonth = row.filter(n => Math.abs(n) === Math.abs(m)).length;
            const order = row.slice(0, j).filter(n => Math.abs(n) === Math.abs(m)).length;
            const small = calendar && sameMonth > 1;
            const x = small ? (order - (sameMonth - 1) / 2) * 3.4 : 0;
            const y = calendar ? (Math.abs(m) - 1) * 11 + 6 : j * 10 + 5;
            return <path key={j} transform={`translate(${x} ${y}) scale(${small ? .5 : 1})`}
              d="M0 -4 Q5 3 0 4 Q-5 3 0 -4Z" fill={m > 0 ? "#a24239" : "#fffaf0"}
              stroke={m > 0 ? "#a24239" : "#3c6482"} strokeWidth={small ? 1.4 : 1} />;
          })}
        </g>
      ))}
      <path d="M0 134H270 M278 0V134" stroke="#d1c7b8" strokeDasharray="2 2" />
      {Array.from({ length: undated }, (_, i) =>
        <circle key={i} cx={290 + i % 4 * 12} cy={7 + Math.floor(i / 4) * 14} r="2.4" fill="#918673" />)}
      <g fontSize="9" fill="#665f53">
        <text y="146">{firstYear}</text>
        <text x="115" y="146" textAnchor="middle">1959</text>
        <text x="270" y="146" textAnchor="end">{firstYear + years.length - 1}</text>
        <text x="308" y="146" textAnchor="middle">{t("未定", "N/D")}</text>
      </g>
    </svg>
    <input type="range" min={firstYear} max={firstYear + years.length - 1} value={year}
      aria-label={t("沿年份读侨批", "Explore by year")} aria-valuetext={label}
      onChange={e => point(e.currentTarget.valueAsNumber - firstYear)} />
    <p className="qp-marginal" aria-live="polite">{calendar
      ? t("竖看 1 到 12 月。1961 年的五条里，三条挤在十月。月份照录原表，未换算历法。", "Read down from January to December. Three of the five entries for 1961 fall in month ten. Months follow the catalogue without calendar conversion.")
      : t("把父子俩的信收在一行，逐年向下叠。1959 年有 13 条。空列只说明这一年没有可定位的记录。", "Gather this pair into one row and stack the drops by year. The column for 1959 holds 13 entries. Blank columns mean there are no records we could place there.")}</p>
  </div>;
}

// Same three named agencies and the same linear end widths in both drawings.
// These are comparative sketches from Table B, not the full v3/v4 charts.
const offices = [
  { name: "万益成", en: "Wan Yi Cheng", count: combined, color: "#9a392b" },
  { name: "祥泰隆", en: "Xiang Tai Long", count: 1014, color: "#466878" },
  { name: "永德盛", en: "Yong De Sheng", count: 766, color: "#73654a" },
];

function FlowSketch({ vertical, zh }: { vertical: boolean; zh: boolean }) {
  const total = offices.reduce((n, d) => n + d.count, 0);
  const scale = 86 / total;
  const start = zh ? "新加坡" : "Singapore";
  const end = zh ? "潮安" : "Chao’an";
  return <figure>
    <svg role="img" viewBox="0 0 360 275" aria-label={start + " → " + offices.map(d => (zh ? d.name : d.en) + " " + format(d.count)).join(" / ") + " → " + end}>
      <g transform={vertical ? "translate(180 137) rotate(90) scale(1 -1)" : "translate(180 137)"}>
        {offices.map(({ name, count, color }, i) => {
          const x = -43 + offices.slice(0, i).reduce((n, d) => n + d.count, 0) * scale;
          const h = count * scale;
          const y = (i - 1) * 97 - h / 2;
          return <path key={name} fill={color} opacity={i ? .31 : .75}
            d={`M-102 ${x} C-56 ${x} -52 ${y} 0 ${y} S56 ${x} 102 ${x}
              v${h} C56 ${x+h} 52 ${y+h} 0 ${y+h} S-56 ${x+h} -102 ${x+h}Z`} />;
        })}
        <path d="M-103 -43V43M103 -43V43" stroke="#354b4d" strokeWidth="5" />
      </g>
      <g fill="#334543" textAnchor="middle" fontSize={zh ? 15 : 12}>
        <text x={vertical ? 180 : 42} y={vertical ? 20 : 141}>{start}</text>
        <text x={vertical ? 180 : 318} y={vertical ? 264 : 141}>{end}</text>
        {offices.map((office, i) =>
          <g key={office.name} transform={`translate(${vertical ? 83 + i * 97 : 180} ${vertical ? 137 : 40 + i * 97})`}>
            <rect x="-47" y="-20" width="94" height="40" fill="#fcfaf3" />
            <text y="-4" fill={office.color} fontWeight="550">{zh ? office.name : office.en}</text>
            <text y="13" fontSize="12">{format(office.count)}</text>
          </g>)}
      </g>
    </svg>
    <figcaption>{vertical ? (zh ? "纵排　批局横向铺开，信向下走" : "Vertical　/　A row of agencies") :
      (zh ? "横排　三列依次读出寄地、批局、收地" : "Horizontal　/　Three columns to read across")}</figcaption>
  </figure>;
}

type NotesProps = {
  zh: boolean;
  open: (index: number, x: number, y: number, level: number) => void;
  visit: (index: number) => void;
  first: () => void;
};

export function QiaopiNotes({ zh, open, visit, first }: NotesProps) {
  const t = (cn: string, en: string) => zh ? cn : en;
  const bar = (n: number, label: string) => <div className="qp-rule">
    <span><b>0{n}</b>　{label}</span>
    <button type="button" onClick={n < 3 ? () => visit(n) : first}>
      {n < 3 ? t("下一幕 ↓", "Next act ↓") : t("回到三联图 ↑", "Back to the posters ↑")}
    </button>
  </div>;
  const cut = (index: number, box: string, x: number, y: number, title: string) =>
    <button className="qp-cut" type="button" aria-haspopup="dialog"
      onClick={() => open(index, x, y, window.innerWidth < 650 ? 3 : 2)}>
      <svg viewBox={box} aria-hidden="true">
        <image href={`/portfolio/qiaopi/${index ? "detail" : "page"}-${index + 1}.jpg`}
          width={index ? 3179 : 1062} height={index ? 4494 : 1500} />
      </svg>
      <span>{title} <b aria-hidden="true">＋</b></span>
    </button>;

  return <article className="qp-essay" aria-label={t("推演手记", "Process notes")}>
    <section className="qp-note" tabIndex={-1}>
      {bar(1, t("此岸　/　地图", "Departure　/　Map"))}
      <div className="qp-pair">
        <div>
          {cut(0, "172 323 600 565", .47, .4, t("寄批与回批 · 第一张局部", "Letters and replies · Poster 1"))}
          <p className="qp-marginal">{t("橙线从南洋回潮汕，蓝线捎回家人的回音。地图按地名定位，三张图的次序是我们讲故事的次序。单凭这条弧线，复原不了一封信实际走过的航路。", "Orange leads home to Chaoshan, blue carries replies. The map locates places by name. The three posters tell a story in sequence. An arc alone cannot establish which route any single letter took.")}</p>
        </div>
        <div className="qp-study">
          <Handovers zh={zh} />
          <small>{t("下文据 CADAL 侨批 B 表 50,064 条记录复算。每次只比较寄地和收地都相同的一组。", "Counts below use 50,064 records from CADAL Qiaopi, Table B. Each comparison holds both endpoints fixed.")}</small>
        </div>
      </div>
    </section>

    <section className="qp-note" tabIndex={-1}>
      {bar(2, t("流转　/　桑基图", "Transit　/　Sankey diagram"))}
      <div className="qp-deck">
        <h3>{t("把批局排成一线，海浪就出来了。", "A row of agencies, a swell of waves.")}</h3>
        <p>{t("横排时，眼睛追着一束线往右走。把寄地提到上面、收地放到底下，批局就能在中间排成一行。读者可以在换手的地方停下来，顺着这一行找名字。", "With three columns, your eye follows a band to the right. Put the origins above the destinations and the agencies line up across the middle. The handover becomes a place to pause and look for a name.")}</p>
      </div>
      <div className="qp-sketches">
        <FlowSketch zh={zh} vertical={false} />
        <FlowSketch zh={zh} vertical />
      </div>
      <p className="qp-marginal">{t("根据第 3、4 版构图重画。两图只取新加坡至潮安的三家批局，线宽均与记录数成正比。宽窄说的是条数，不能用来估算汇款金额。", "Studies redrawn from layouts 3 and 4. Both use the same three agencies between Singapore and Chao’an. Band width is proportional to the record count in these sketches. The widths tell us nothing about the sums remitted.")}</p>
      <div className="qp-pair qp-pair--agency">
        <div>
          {cut(1, "400 2260 850 440", .2, .54, t("万益成 · 第二张局部", "Wan Yi Cheng · Poster 2"))}
          <div className="qp-compare" aria-hidden="true"><span>1,566</span>→<span>1,267</span></div>
          <p>{t("按完整局名查「新加坡万益成保家银信」，B 表有 1,566 条，和终稿一致。换个问法，从新加坡寄到潮安、批局主体名为「万益成」的有多少？合并三种原文，得到 1,267 条。", "The full agency name on the poster matches 1,566 records in Table B. Now limit the route to Singapore–Chao’an and group three spellings under Wan Yi Cheng. That gives us 1,267.")}</p>
        </div>
        <div className="qp-study"><Agency zh={zh} /></div>
      </div>
    </section>

    <section className="qp-note" tabIndex={-1}>
      {bar(3, t("彼岸　/　雨帘与蒲公英", "Arrival　/　Rain and dandelions"))}
      <div className="qp-deck">
        <h3>{t("雨落在哪个月，信寄给了谁？", "When did it rain? Who got a letter?")}</h3>
        <p>{t("我想让两岸的天气不一样。南洋那头有海浪，回到潮汕，回南天的水汽就凝成了檐下的雨。起初一行是一个月。后来我想让人先看见，家里是谁在等。", "I wanted each shore to have its own weather. Waves at sea gave way to rain under the eaves in the damp southern spring. Each row used to stand for a month. I wanted the reader to see who was waiting at home.")}</p>
      </div>
      <figure className="qp-curtain">
        <button type="button" aria-label={t("放大终稿第四行", "Enlarge the fourth row")} aria-haspopup="dialog"
          onClick={() => open(2, .83, .38, 3)}>
          <svg viewBox="0 1265 3160 955" aria-hidden="true">
            <image width="3179" height="4494" href="/portfolio/qiaopi/detail-3.jpg" />
            <rect x="2802" y="1662" width="335" height="91" rx="3" stroke="#943b2e" strokeWidth="5" fill="none" />
          </svg>
        </button>
        <figcaption>{t("第三张局部　/　第四行 · 谢树泉 → 谢锦濠　115 条", "Poster 3, row 04　/　Xie Shuquan → Xie Jinhao　115 records")}　＋</figcaption>
      </figure>
      <div className="qp-pair qp-pair--rain">
        <div>
          <h3>{t("谢树泉写给谢锦濠", "A father writes to his son")}</h3>
          <p>{t("这一行里，父亲写了 99 次「我儿」，14 次「吾儿」。有一回只写了一个「儿」字，还有一处空白。", "In this row, a father addresses his son as 我儿 99 times and 吾儿 14 times. Both mean “my son”. Once he writes only 儿, “son”. One entry is blank.")}</p>
          <p>{t("我取出这 115 条，把两种排法重新画了一遍。这里一滴只代表一条记录。61 条年份可读，画实心。21 条年份推定，留空心。33 条年份未定，两次都留在右边。", "I redrew both layouts with just these 115 entries. Here one drop is one record. Solid drops mark 61 dated entries, hollow drops 21 inferred years. The 33 undated entries stay on the right in both views.")}</p>
          <div className="qp-dateline">
            <span lang="zh">庚寅年六月廿七日</span>
            <strong>1950　{t("推定", "inferred")}</strong>
          </div>
          <p className="qp-marginal">{t("原始日期只写干支。B 表将它归入 1950 年，标为「干支推定年份」。干支会重复，选定这一轮的依据仍待核对。", "The date gives a cyclical year. Table B assigns it to 1950 and flags the year as inferred. The cycle repeats. The reason for choosing this particular cycle remains unclear.")}</p>
        </div>
        <Rain zh={zh} />
      </div>
      <div className="qp-pair qp-pair--seed">
        {cut(2, "63 3113 1115 763", .18, .796, t("陈秋福的通信关系 · 第三张局部", "Chen Qiufu’s correspondents · Poster 3"))}
        <div>
          <h3>{t("我喜欢蒲公英的样子。", "I liked the shape of a dandelion.")}</h3>
          <p>{t("最初的理由很简单。两个人的名字用细线牵起来，一圈散开，我觉得很好看。", "I started with a simple pleasure. Two names joined by a hairline, then a whole circle of them fanning out.")}</p>
          <p>{t("试着从中心下方的陈秋德读向陈秋福。前者寄，后者收，原文称「胞兄」。图上一个点标一个名字，一条线连起寄收双方。要知道谁寄给谁，得回看称谓和寄收字段。", "Follow Chen Qiude just below the centre to Chen Qiufu at the centre. Qiude writes to Qiufu as his elder brother. Each point labels a name. Each line joins correspondents. The salutation and the two address fields give the direction.")}</p>
          <p className="qp-marginal">{t("中心是选来讲述的人。线的长短留给排版，同名也有可能是不同的人。单靠这张图，还画不出家谱。", "The centre is a choice of subject. Distance is a layout choice. Different people may share a name, so the diagram alone cannot establish a family tree.")}</p>
        </div>
      </div>
    </section>
  </article>;
}
