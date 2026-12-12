import "./LanyardHardware.css";

/** Decorative parts shared by the Index badge and its opened archive. */
export function LanyardRail() {
  return <span className="lanyard-rail" aria-hidden="true"><span className="lanyard-rail__mount lanyard-rail__mount--left" /><span className="lanyard-rail__mount lanyard-rail__mount--right" /><span className="lanyard-rail__bar" /></span>;
}

export function LanyardConnector() {
  return (
    <span className="lanyard-assembly" aria-hidden="true">
      <span className="lanyard-assembly__ring" />
      <span className="lanyard-assembly__fabric"><i /></span>
      <span className="lanyard-assembly__crimp" />
      <span className="lanyard-assembly__reel"><i /></span>
      <span className="lanyard-assembly__cord" />
      <span className="lanyard-assembly__clip"><i /></span>
    </span>
  );
}
