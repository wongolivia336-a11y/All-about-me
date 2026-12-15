import { useRef, type PointerEvent } from "react";
import { DESK_FACE } from "../brand/deskFace";
import { useLanguage } from "../i18n";

// Small stamps on the CRT, in its own pixel grid.
const STAMPS = {
  cup: "M2 2h4v1h1v1h2V3h1V2h4v1h1v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H5v-1H4v-1H3v-1H2V9H1V8H0V4h1V3h1Z",
  keys: "M4 3h4V2h4V1h3v10h-1v1h-3v-1h-1V9h1V8h2V4h-3v1H6v7H5v1H2v-1H1v-2h1V9h2Z",
  books: "M0 2h5v1h2v1h2V3h2V2h5v10h-5v1H9v1H7v-1H5v-1H0Zm2 2v6h3v1h2V6H6V5H5V4Zm12 0h-3v1h-1v1H9v5h2v-1h3Z",
} as const;

// Keep motion outside the paper filter. Only the little pixel face needs
// repainting as the pointer crosses the desk.
export function DeskPrint({ enter, prepare }: { enter: React.MouseEventHandler<HTMLButtonElement>; prepare: () => void }) {
  const { language, copy } = useLanguage();
  const face = useRef<SVGGElement>(null);
  const key = useRef<SVGRectElement>(null);
  const clear = (event: PointerEvent<HTMLButtonElement>) => {
    delete event.currentTarget.dataset.peek;
    event.currentTarget.style.removeProperty("--light-x");
    event.currentTarget.style.removeProperty("--light-y");
    face.current?.style.removeProperty("transform");
  };
  const look = (event: PointerEvent<HTMLButtonElement>) => {
    const pixels = face.current;
    if (!event.isPrimary || !pixels || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const desk = event.currentTarget;
    const bounds = desk.getBoundingClientRect();
    const px = (event.clientX - bounds.left) / bounds.width * 550;
    const py = (event.clientY - bounds.top) / bounds.height * 360;
    // Invert the keyboard's drawing matrix to land on the same printed
    // key at all responsive sizes. No separate click targets inside the door.
    const row = (py - 252 - .155 * (px - 151)) / .835;
    const col = px - 151 + row;
    let peek: keyof typeof STAMPS | undefined;
    if (px > 33 && px < 142 && py > 143 && py < 257) peek = "cup";
    else if (px >= 392 && px <= 492 && py >= 163 && py <= 263) peek = "books";
    else if (key.current && col >= 10 && col < 198 && row >= 8 && row < 56) {
      peek = "keys";
      const space = row > 43 && col >= 54 && col < 130;
      key.current.setAttribute("x", String(space ? 54 : Math.min(183, Math.floor(col / 13) * 13 + 1)));
      key.current.setAttribute("y", String(space ? 44 : Math.floor(row / 11) * 11 + 1));
      key.current.setAttribute("width", space ? "76" : "10");
    }
    if (peek !== desk.dataset.peek) {
      if (peek) desk.dataset.peek = peek;
      else delete desk.dataset.peek;
    }
    if (event.pointerType === "touch") return;
    const x = Math.round((event.clientX - bounds.left) / bounds.width * 6 - 2.6);
    const y = Math.round((event.clientY - bounds.top) / bounds.height * 4 - 1.4);
    desk.style.setProperty("--light-x", (x * 5) + "px");
    desk.style.setProperty("--light-y", (y * 5) + "px");
    const gaze = "translate(" + x * 2.6 + "px," + y * 2.1 + "px)";
    if (pixels.style.transform !== gaze) pixels.style.transform = gaze;
  };
  return (
    <button type="button" className="desk-print" aria-label={copy.enterRoom}
      onClick={enter} onPointerEnter={e => { if (e.pointerType !== "touch") prepare(); }}
      onPointerDown={look} onPointerMove={look} onPointerUp={event => { if (event.pointerType !== "mouse") clear(event); }}
      onPointerLeave={clear} onPointerCancel={clear} onFocus={prepare}>
      <span className="desk-daylight" aria-hidden="true" />
      <svg viewBox="0 0 550 360" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="desk-phosphor">
            <stop stopColor="#fffde1" />
            <stop offset=".53" stopColor="#fff5b5" stopOpacity=".88" />
            <stop offset=".76" stopColor="#ffbc76" stopOpacity=".35" />
            <stop offset="1" stopColor="#ff9772" stopOpacity="0" />
          </radialGradient>
          <pattern id="desk-dot" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
            <circle cx="2" cy="2" r="1.18" fill="#363b34" />
          </pattern>
          <pattern id="desk-keys" width="13" height="11" patternUnits="userSpaceOnUse">
            <path d="M1 1h10v7H1z" fill="#fffdf4" stroke="#37372e" strokeWidth="1.4" />
            <path d="M1 9h10" stroke="#37372e" strokeWidth="1.6" />
          </pattern>
          <filter id="desk-ink" x="-5%" y="-6%" width="110%" height="112%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".38" numOctaves="2" seed="6" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.1" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g stroke="#34372f" strokeWidth="2.9" strokeLinejoin="round" strokeLinecap="round" filter="url(#desk-ink)">
          <path d="m27 265 245-77 245 38-229 108z" fill="url(#desk-dot)" stroke="none" opacity=".35" />
          <path d="M371 218c102-40 113-12 77 13-21 16-25 17-27 47M194 226q-83-7-82 28t69 23" />
          {/* Bound notebooks peeking out behind the computer */}
          <path d="m314 222 73-25 104 12 1 20-86 35-96-15z" fill="#a9b8ce" />
          <path d="m404 247 85-33v10l-86 34z" fill="#fffaf0" strokeWidth="1.5" />
          <path d="m334 194 45-16 101 10 2 18-77 32-93-15z" fill="#dba9ac" />
          <path d="m405 222 72-29v10l-72 29z" fill="#fffaf0" strokeWidth="1.6" />
          <path d="m326 185 52-17 112 4-78 35-79-7z" fill="#b0bea3" />
          <path d="m412 207 78-35v12l-77 35-72-8v-11z" fill="#fffbee" />
          <path d="m449 200 14-7 10 10-8-1-4 6z" fill="#eac773" strokeWidth="1.5" />
          {/* Tapered casing, vents and drive */}
          <path d="m174 223 137 19 66-29-2 23-64 31-136-21z" fill="#8e907b" />
          <path d="m183 236 121 18v11l-120-17z" fill="#ece6d1" />
          <path d="M157 59q0-8 7-10l77-20q4-1 12 0l127 15q9 1 10 11l3 151q0 9-6 13l-70 35-154-20q-10-1-10-11z" fill="#eee8d4" />
          <path d="m318 70 66-24q6 0 6 11l3 148q0 10-6 13l-70 36z" fill="#b6bfaa" />
          <path d="m319 70 65-23 5 4 3 164-74 38z" stroke="none" fill="url(#desk-dot)" opacity=".82" />
          <path d="m348 62 6 169m-1-171 5 169" strokeWidth="1.3" />
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${357 + i * 3.1} ${83 - i * 1.15}l1 23`} strokeWidth="1.7" />)}
          <path d="m161 50 149 16q9 2 9 10l-2 173q-1 6-11 4l-146-19q-8-2-7-11l4-166q0-7 4-7z" fill="#faf6e8" />
          <path d="m167 74q1-9 9-8l119 13q10 0 10 10l-1 88q0 9-9 8l-122-15q-9-1-8-11z" fill="#c4bca8" />
          <path d="m173 80 123 13 1 81-124-15z" fill="url(#desk-dot)" stroke="none" />
          <g transform="matrix(1 .113 -.018 1 178 78)">
            <rect className="desk-print__glass" width="115" height="79" rx="12" fill="#35443c" />
            <ellipse className="desk-print__bloom" cx="57" cy="39" rx="88" ry="66" stroke="none" fill="url(#desk-phosphor)" />
            <path d="M6 34Q5 8 13 8L45 7" stroke="#a8b397" strokeWidth="2" />
          </g>
          <path d="m236 208 63 8m-4-11 4 1" strokeWidth="5" />
          <path d="m169 218 15 2m-15 3 15 2m-15 3 15 2" strokeWidth="1.4" />
          <use href="#clover" x="166" y="186" width="23" height="23" stroke="none" />
          {/* Keyboard in one perspective plane */}
          <g transform="matrix(1 .155 -1 .68 151 252)">
            <rect width="208" height="66" y="7" rx="5" fill="#918e7b" />
            <rect width="208" height="65" rx="5" fill="#eee9d7" />
            <rect x="9" y="7" width="190" height="51" fill="url(#desk-keys)" strokeWidth="1.5" />
            <rect x="54" y="43" width="76" height="11" rx="2" fill="#f5f0da" strokeWidth="1.7" />
          </g>
          <path d="M389 279q30-22 47-2l1 10-34 24q-17 4-36-5l-4-7z" fill="#c2beaa" />
          <path d="m364 297 30-24q16-11 39 2l-33 27q-16 2-36-5z" fill="#faf6e6" />
          <path d="m389 278 33 5m-15-2 13-10" strokeWidth="1.7" />
          {/* Coffee cup and two pencil marks */}
          <path d="M64 198c-40-23-43 31 5 34l1-10c-30-1-32-27-7-13z" fill="#f7eee2" />
          <path d="m58 185 76-1-10 58q-23 18-56 0z" fill="#d7a3a0" />
          <path d="m62 192 16 5 7 51-15-5z" fill="url(#desk-dot)" stroke="none" />
          <ellipse cx="96" cy="185" rx="38" ry="11" fill="#fff8e8" />
          <ellipse cx="96" cy="188" rx="31" ry="6" fill="#41362c" stroke="none" />
          <path d="M94 215q10-14 14-4 4 7-11 18-18-10-14-18 5-7 11 4" fill="#fffae9" stroke="none" />
          <path className="desk-steam" d="M85 166q9-8-1-17t1-15m19 25q9-9-1-17t1-20" strokeWidth="2.4" />
          <path d="m124 50-16-15m22-1-3-16m-12 47-20-2" stroke="#d6a142" strokeWidth="4.5" />
          <path d="M448 90q-2 16-14 17 12 0 14 15 0-13 13-17-14-1-13-15zm26 35q-1 9-8 10 7 0 8 9 0-8 8-10-8 0-8-9z" fill="#f5d390" strokeWidth="2" />
        </g>
        <g transform="matrix(1 .155 -1 .68 151 252)">
          <rect ref={key} className="desk-strike" height="8" rx="1" fill="#d99672" stroke="#5a3c2e" />
        </g>
        <g transform="matrix(1 .113 -.018 1 178 78)">
          <g transform="translate(29 14) scale(3.6)" fill="#34372f" fillRule="evenodd">
            {Object.entries(STAMPS).map(([name, d]) => <path key={name} className={`desk-stamp desk-stamp--${name}`} d={d} />)}
          </g>
          <g ref={face} className="desk-print__face" fill="#eaf3d8">
            {DESK_FACE.map((row, y) => [...row].map((pixel, x) =>
              pixel === "#" && <rect key={x + "-" + y} x={29 + x * 3.6} y={15 + y * 3.6} width="3.9" height="3.9"
                className={y >= 2 && y <= 4 && x !== 8 ? "desk-eye" : undefined} />
            ))}
          </g>
        </g>
      </svg>
      <span className="desk-print__note">{language === "zh" ? "进我的房间" : "Enter my room"}
        <svg viewBox="0 0 72 38" fill="none" aria-hidden="true">
          <path d="M69 3Q58 35 5 25m13-9L4 25l12 10" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      </span>
    </button>
  );
}
