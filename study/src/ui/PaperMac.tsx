import { useId } from "react";

/** Front view of the Index computer, leaving the live CRT clear of the ink filter. */
export function PaperMac() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const screen = `url(#dots-${id})`;
  return (
    <svg viewBox="0 0 400 332" fill="none" aria-hidden="true" stroke="#373b32" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <pattern id={"dots-" + id} width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <circle cx="2.3" cy="2.3" r="1.2" fill="#3e4038" stroke="none" />
        </pattern>
        <filter id={"ink-" + id} colorInterpolationFilters="sRGB" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency=".38" numOctaves="2" seed="6" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.9" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter={`url(#ink-${id})`}>
        <path d="M37 276 182 244 384 271 321 298 72 299Z" stroke="none" fill={screen} opacity=".42" />
        <path d="M297 236C377 222 316 295 349 285C392 272 371 243 353 249C333 255 329 281 351 297" strokeWidth="2.3" />
        <path d="M333 292q4-8 17-8t16 8l5 15q-2 10-20 10t-21-9Z" fill="#ddd4bd" />
        <path d="M334 294q17 6 32 0m-16-9v12" strokeWidth="1.9" />
        <path d="M90 242v23l14 10h197l16-14v-22Z" fill="#959684" />
        <path d="M108 20q-17 2-19 14l-9 193q0 18 15 21l196 4 27-13q7-3 7-11L310 34q-1-8-10-10L276 15Z" fill="#b4bfa8" />
        <path d="M291 33 308 28l16 203-32 16Z" fill={screen} stroke="none" />
        <path d="m83 36 24-20Q113 11 123 11l156 1q8 0 14 5l15 13-21 11Z" fill="#e9e3ce" />
        <path d="M93 28Q80 28 79 41L77 236q0 15 13 16l196 1q16 0 16-14l-4-198q-1-13-13-13Z" fill="#f7f2df" />
        <path d="M105 42q-11 0-11 12l-1 119q0 14 13 14l165 1q14 0 13-12l-1-120q0-14-14-14Z" fill="#c4bca8" />
        <path d="M100 57h176v120l-176-1Z" fill={screen} stroke="none" />
        <path d="M123 52c-13 1-19 5-20 21q-3 43 0 83c1 14 7 19 21 20q64 4 129 0c15-1 20-8 21-20q3-42 0-83c-1-14-6-20-21-21q-65-3-130 0Z" fill="#fffef4" />
        <path d="M112 92Q109 62 126 62l30-2" stroke="#c8cdb7" strokeWidth="2" />
        <path d="m194 219 81 1m-7-13h7" strokeWidth="5" />
        <path d="M98 235h19m-19 5h19m154-7h6m-6 5h6" strokeWidth="1.7" />
        <g stroke="none" transform="translate(107 211) rotate(-9)">
          {["#a7b39a", "#d8b0b2", "#e6d09a", "#b2c1d3"].map((ink, i) =>
            <path key={ink} transform={`rotate(${i * 90})`} d="M-1-1Q-14-2-12-8q1-4 5-3 3-4 6-1 3 2 0 11Z" fill={ink} />
          )}
        </g>
        <path d="m112 258 177 1" strokeWidth="1.4" />
        <path d="M71 301q-19-9-11-26t27-14" strokeWidth="2" />
        <path d="m80 280-23 30 1 9 246 1 2-10-23-30Z" fill="#b8b39f" />
        <path d="M80 280h204l22 30H57Z" fill="#f7f1dd" />
        <path d="M75 302h211m-205-7h198m-193-7h189" strokeDasharray="9 5" strokeWidth="3.7" />
        <path d="M143 302h73" stroke="#f7f1dd" strokeWidth="6" />
        <path d="M145 302h68" strokeWidth="3.7" />
        <path d="M55 94 32 81m29-2L53 57m-3 50-21 1" strokeWidth="4.5" stroke="#d19b40" />
        <path d="M353 127q-3 21-16 21 15 4 16 18 1-14 16-19-13-1-16-20Zm21 34q-1 12-9 13 8 0 9 11 2-10 10-11-9-2-10-13Z" strokeWidth="2.2" fill="#f2d08d" />
      </g>
    </svg>
  );
}
