import { useId } from "react";
import type { ArchiveEntry } from "../data/library";
import { themeConfig } from "../data/themeConfig";

/** Reprint the Mac's file icon when a project has no full-size illustration. */
export function ProjectStamp({ entry }: { entry: ArchiveEntry }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { accent, ink } = themeConfig[entry.primaryTheme];
  return (
    <svg className="project-stamp" viewBox="0 0 320 218" aria-hidden="true" fill="none">
      <defs>
        <pattern id={id + "-perfs"} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle r="2.6" fill="#000" /><circle cx="10" r="2.6" fill="#000" />
          <circle cy="10" r="2.6" fill="#000" /><circle cx="10" cy="10" r="2.6" fill="#000" />
        </pattern>
        <mask id={id + "-paper"}>
          <rect width="140" height="160" fill="#fff" />
          <rect width="140" height="160" fill={`url(#${id}-perfs)`} />
          <rect x="4" y="4" width="132" height="152" fill="#fff" />
        </mask>
        <pattern id={id + "-dots"} width="3.2" height="3.2" patternTransform="rotate(18)" patternUnits="userSpaceOnUse">
          <circle cx="1.6" cy="1.6" r=".75" fill={ink} opacity=".35" />
        </pattern>
      </defs>
      <g transform="translate(90 29) rotate(-7 70 80)" mask={`url(#${id}-paper)`}>
        <rect width="140" height="160" fill="#fffef8" />
        <rect x="11" y="11" width="118" height="138" fill={accent} fillOpacity=".5" stroke={ink} />
        <rect x="11" y="11" width="118" height="138" fill={`url(#${id}-dots)`} />
        <image href={entry.desktopIcon} x="30" y="29" width="80" height="80" style={{ mixBlendMode: "multiply" }} />
        <path d="M11 121H129" stroke={ink} />
        <text x="70" y="139" fontSize="10" fontFamily="monospace" fill={ink} textAnchor="middle" letterSpacing="1.4">FOUR HEARTS</text>
      </g>
      <g transform="translate(232 139) rotate(12)" opacity=".78" stroke={ink}>
        <circle r="29"/><circle r="25"/>
        <path d="M-24-9H24M-24 9H24M-77 -6q10-5 22 0t24 0m-46 6q10-5 22 0t24 0m-46 6q10-5 22 0t24 0"/>
        <text x="0" y="4" textAnchor="middle" stroke="none" fontFamily="monospace" fill={ink} fontSize="12">{entry.year}</text>
      </g>
    </svg>
  );
}
