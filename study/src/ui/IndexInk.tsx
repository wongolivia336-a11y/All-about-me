import { HEART_PETAL } from "../data/heartPalette";
import type { IndexSectionKind } from "./IndexV9Interactions";

const leaves = ["works", "journal", "experience", "education"] as const;
const strokes = {
  works: "M2 9Q43 1 97 5Q45 6 20 12",
  journal: "M2 7Q14 1 26 7T51 7T76 7T98 6",
  experience: "M2 8Q42 7 96 4L74 11",
  education: "M3 8Q31 1 50 9Q71 1 97 6",
};

// The same four pen strokes sign the tabs and the corresponding headings.
export function InkLine({ kind }: { kind: IndexSectionKind }) {
  return <svg className="ink-line" aria-hidden="true" viewBox="0 0 100 16" preserveAspectRatio="none">
    <path pathLength="1" d={strokes[kind]} stroke={HEART_PETAL[leaves.indexOf(kind)]} />
  </svg>;
}

// The pigment sits over an unchanged black plate, so the wordmark and
// leaves can reverse mid-hover without replacing the logo or losing contrast.
export function InkMark({ paths }: { paths: readonly string[] }) {
  return <svg aria-hidden="true" className="nav-mark" viewBox="-110 -110 220 220">
    {paths.map((d, i) => <g key={d} data-petal={leaves[i]}>
      <path d={d} fill="#252621" />
      <path className="leaf-ink" d={d} fill={HEART_PETAL[i]} />
    </g>)}
  </svg>;
}

// A tiny studio behind a hinged arch. The frame stays still while the
// panel swings on its left edge and the opening casts one pool of light.
export function StudioDoor() {
  return <span className="studio-door" aria-hidden="true">
    <span className="studio-door__beam" />
    <svg viewBox="0 0 36 48" fill="none">
      <defs>
        <linearGradient id="arch-wood" x1="0" y1="0" x2="1" y2=".6">
          <stop stopColor="#fffcec"/><stop offset=".37" stopColor="#eddbb9"/>
          <stop offset=".66" stopColor="#c9af8c"/><stop offset="1" stopColor="#faeed5"/>
        </linearGradient>
        <linearGradient id="studio-day" x1="0" y1="0" x2=".3" y2="1">
          <stop stopColor="#98b6bf"/><stop offset=".56" stopColor="#fff2bf"/><stop offset="1" stopColor="#ffc65d"/>
        </linearGradient>
      </defs>
      <path d="M2 46V18a16 16 0 0 1 32 0v28z" fill="url(#arch-wood)" stroke="#998265" strokeWidth="1.4"/>
      <path d="M4 45V18a14 14 0 0 1 28 0v27" stroke="#fff9e4" strokeWidth="2"/>
      <path d="M6 45V18a12 12 0 0 1 24 0v27z" fill="url(#studio-day)" stroke="#896f50"/>
      <path d="M23 10v17m-9-10h15" stroke="#fff9d7" strokeWidth="1.6"/>
      <path d="M9 37h21m-3 0v7" stroke="#986c4c" strokeWidth="2"/>
      <g stroke="#665843" strokeWidth="1.05" strokeLinejoin="round">
        <path d="M15 24h11v12H15z" fill="#fffae5"/>
        <path d="M16.8 26h7.5v6h-7.5z" fill="#3b5548"/>
        <path d="M18.5 28h.4m3 0h.4M19 30q1.2 1.4 2.7 0" stroke="#fef9d1"/>
      </g>
      <path d="M12 46h19" stroke="#fcf2d4" strokeWidth="2"/>
    </svg>
    <span className="studio-door__panel"><i /></span>
    <svg className="studio-door__star" viewBox="0 0 15 17"><path d="M7 1Q7 8 1 8Q7 9 7 16Q8 9 14 8Q8 8 7 1Z" fill="#ffdc86" stroke="#865d2c" strokeWidth="1.15"/></svg>
  </span>;
}

export function BrushStamp() {
  return <symbol id="v9-language-brush" viewBox="0 0 64 140">
    <linearGradient id="ink-handle">
      <stop stopColor="#935232"/><stop offset=".3" stopColor="#edbd78"/><stop offset=".55" stopColor="#ffda97"/>
      <stop offset=".85" stopColor="#c77843"/><stop offset="1" stopColor="#995736"/>
    </linearGradient>
    <linearGradient id="ink-band">
      <stop stopColor="#6a6d65"/><stop offset=".18" stopColor="#ded8bf"/><stop offset=".38" stopColor="#a8a79e"/>
      <stop offset=".62" stopColor="#fffef3"/><stop offset=".9" stopColor="#aaa597"/><stop offset="1" stopColor="#777566"/>
    </linearGradient>
    <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="2.5" stroke="#604734">
      <path d="M13 76C13 64 25 64 24 46L20 17C18-2 46-2 44 17L40 46C39 64 51 64 51 76Z" fill="url(#ink-handle)" />
      <circle cx="32" cy="16" r="4.2" fill="#fffefa" />
      <path d="M26 26Q31 52 26 59M22 68H42" stroke="#ffebbb" fill="none" strokeWidth="2"/>
      <path d="M11 94L7 129 12 133 20 132 24 136 36 133 45 135 57 131 53 94Z" fill="#e5cd9c"/>
      <path d="M16 101l-2 22m9-21-1 15m8-10-1 16m7-24 2 23m6-21 3 20m3-13 1 13" fill="none" stroke="#b49567" strokeWidth="2"/>
      <path d="M9 116l10-3 5 5 9-3 7 3 14-5 2 17-11 4-9-2-11 3-7-4-10-1z" stroke="none" fill="url(#v9-brush-paint)"/>
      <rect x="9.5" y="73" width="45" height="27" rx="4" fill="url(#ink-band)" />
      <path d="M12 78H52M11 94H53" stroke="#776e5a" strokeWidth="1.7"/>
      <path d="M17 85h1m27 0h1" strokeWidth="4"/>
    </g>
    <linearGradient id="v9-brush-paint">
      {HEART_PETAL.map((color, i) => <stop key={color} offset={i / 3} stopColor={color} />)}
    </linearGradient>
  </symbol>;
}
