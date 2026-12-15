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
      ? "按原文逐字统计，新加坡的万益成就要算作三家批局。多读一眼，变的其实是前面的地名。"
      : "If we counted each spelling separately, we’d have three agencies on the Singapore–Chao’an route. Look closely and the only thing that changes is the place name before Wan Yi Cheng."}</p>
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

// One sender/recipient pair in plate 03, group 04. Columns are [read, inferred].
// Count through all 27 years so an empty year cannot collapse the horizontal scale.
const years = [
  [0, 3], [0, 1], [3, 1], [3, 0], [2, 0], [6, 0], [0, 3], [2, 0], [5, 2],
  [4, 3], [8, 4], [10, 3], [2, 0], [5, 0], [2, 0], [1, 1], [2, 0], [1, 0],
  [1, 0], [2, 0], [0, 0], [0, 0], [1, 0], [0, 0], [0, 0], [0, 0], [1, 0],
];
const firstYear = 1948;
const undated = 33;

function Rain({ zh }: { zh: boolean }) {
  const [index, point] = useState(1959 - firstYear);
  function trace(event: PointerEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    // 27 year columns, each 10 units wide. The last strip has no dates.
    const x = (event.clientX - bounds.left) * event.currentTarget.viewBox.baseVal.width / bounds.width;
    const column = Math.floor(x / 10);
    if (column >= 0 && column < years.length) point(column);
  }

  const year = firstYear + index;
  const [read, inferred] = years[index];
  const label = zh ? `${year} 年，年份可读 ${read} 条，推定 ${inferred} 条` : `${year}, ${read} dated, ${inferred} inferred`;

  return <>
    <h3>{zh ? "谢树泉写给谢锦濠" : "A father writes to his son"}</h3>
    <p>{zh
      ? "第三张图的第四行，是一位父亲写给儿子的信。115 条记录里，99 次写「我儿」，14 次写「吾儿」。有一回只写了一个「儿」字，还有一处空白。"
      : "In the fourth row of the last poster, Xie Shuquan writes to Xie Jinhao. Of the 115 entries, 99 read 我儿 and 14 read 吾儿. Both mean “my son”. Once he writes just 儿, “son”. One entry is blank."}</p>
    <div className="qp-rain">
      <div className="qp-rain__readout" aria-hidden="true">
        <b>{year}</b><span>{zh ? "可读" : "Dated"} {read}</span><span>{zh ? "推定" : "Inferred"} {inferred}</span>
      </div>
      <svg viewBox="0 0 332 147" aria-hidden="true" onPointerDown={trace} onPointerMove={trace}>
        <rect x={index * 10} width="10" height="133" fill="#a6472a" opacity=".18" />
        {years.map(([a, b], i) => (
          <g key={i} transform={`translate(${5 + i * 10} 5)`}>
            {Array.from({ length: a + b }, (_, j) =>
              <path key={j} transform={`translate(0 ${j * 10})`} d="M0 -4 Q5 3 0 4 Q-5 3 0 -4Z"
                fill={j < a ? "#a24239" : "#fffaf0"} stroke={j < a ? "#a24239" : "#4b6b80"} />)}
          </g>
        ))}
        <path d="M0 134H270 M278 0V134" stroke="#d1c7b8" strokeDasharray="2 2" />
        {Array.from({ length: undated }, (_, i) =>
          <circle key={i} cx={290 + i % 4 * 12} cy={7 + Math.floor(i / 4) * 14} r="2.4" fill="#918673" />)}
        <g fontSize="10" fill="#665f53">
          <text y="146">{firstYear}</text>
          <text x="270" y="146" textAnchor="end">{firstYear + years.length - 1}</text>
          <text x="308" y="146" textAnchor="middle">{zh ? "未定" : "N/D"}</text>
        </g>
      </svg>
      <input type="range" min={firstYear} max={firstYear + years.length - 1} value={year}
        aria-label={zh ? "沿年份读侨批" : "Explore by year"} aria-valuetext={label}
        onChange={(e) => point(e.currentTarget.valueAsNumber - firstYear)} />
    </div>
    <p className="qp-marginal">{zh
      ? "沿着雨帘划过去，每一滴是一条记录。能读出年份的 61 条画成实心，推定的 21 条留了空心。余下 33 条还不知道该落在哪一年，单放在右边。"
      : "Move along the years. Each drop is one record. We could read the year on 61 of them. The 21 hollow drops mark inferred years. A further 33 records sit to the right, still undated."}</p>
  </>;
}

const cases = [Handovers, Agency, Rain];

export function QiaopiNotes({ page, zh, next }: { page: number; zh: boolean; next: () => void }) {
  const Study = cases[page];
  return (
    <section className="qp-study" aria-label={zh ? "推演手记" : "Process notes"}>
      <Study zh={zh} />
      <div className="qp-study__foot">
        <small>{zh ? "据 CADAL 侨批数据 B 库复算" : "Source · CADAL Qiaopi, Table B"}</small>
        <button type="button" onClick={next}>{page === 2 ? (zh ? "回到开头" : "First note") : (zh ? "下一页" : "Next note")} →</button>
      </div>
    </section>
  );
}
