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
    <h3>{zh ? "线画到一半，断了。" : "Where the line breaks"}</h3>
    <p>{zh ? "地图上，一条弧线就能连起两个地名。可要在中间添个名字，写清谁经手了这封信，就难了。" :
      "The first sketch joined two places with an arc. Adding a column for the agency that handled each letter left gaps in the middle."}</p>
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
      ? <>斜纹处占这一组的 <strong>{share}%</strong>。信从哪里来、寄往哪里都知道，唯独经手那一栏空着，或写着「不详」。</>
      : <>For <strong>{share}%</strong> of this group, we know both places but cannot identify the agency. The hatched area keeps those records visible.</>}</p>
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
    <h3>{zh ? "新嘉坡，还是新加坡？" : "Singapore, spelled two ways"}</h3>
    <p>{zh
      ? "从新加坡寄潮安的侨批里，万益成有三种写法。只认字面，同一家批局就分成了三家。"
      : "In the Singapore to Chao’an records, the agency Wan Yi Cheng appears three ways. Even a single character can split the count."}</p>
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
      {joined ? (zh ? "展开三种原文" : "Show all three entries") : (zh ? "按批局名归在一起" : "Group by agency")}
    </button>
    <p className="qp-marginal" aria-live="polite">{joined
      ? (zh ? "万益成名下合计 1,267 条。翻回原文，那个「嘉」字还在。" : "1,267 records under one name. The original spellings remain in the archive.")
      : (zh ? "前两行只差「嘉」和「加」。再往下看，有一条连地名都省去了。" : "Spot 嘉 and 加. The last entry drops the place entirely.")}</p>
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
  const label = zh ? `${year} 年，直读 ${read} 条，推定 ${inferred} 条` : `${year}, ${read} direct, ${inferred} inferred`;

  return <>
    <h3>{zh ? "「我儿」写了多少次？" : "Two ways to write “my son”"}</h3>
    <p>{zh
      ? "第四行，谢树泉写给谢锦濠。115 条记录里，99 次写「我儿」，14 次写「吾儿」，一次只写了个「儿」字，还有一处空白。"
      : "In row four, Xie Shuquan writes to Xie Jinhao. Among 115 entries, 99 say 我儿 and 14 say 吾儿. Both mean “my son”. One says 儿, “son”. One is blank."}</p>
    <div className="qp-rain">
      <div className="qp-rain__readout" aria-hidden="true">
        <b>{year}</b><span>{zh ? "直读" : "Direct"} {read}</span><span>{zh ? "推定" : "Inferred"} {inferred}</span>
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
      ? "划过雨帘，一滴一条。61 条能读出年份，21 条靠推定，画成空心。还有 33 条年份未定，先在右边给它们留个位置。"
      : "Trace the rain. 61 drops have recorded years and 21 hollow drops have estimated ones. The 33 dots at right are undated."}</p>
  </>;
}

const cases = [Handovers, Agency, Rain];

export function QiaopiNotes({ page, zh, next }: { page: number; zh: boolean; next: () => void }) {
  const Study = cases[page];
  return (
    <section className="qp-study" aria-label={zh ? "推演手记" : "Process notes"}>
      <Study zh={zh} />
      <div className="qp-study__foot">
        <small>{zh ? "据 CADAL 侨批数据 B 库复算" : "Recounted from CADAL · B"}</small>
        <button type="button" onClick={next}>{page === 2 ? (zh ? "回到开头" : "First note") : (zh ? "下一页" : "Next note")} →</button>
      </div>
    </section>
  );
}
