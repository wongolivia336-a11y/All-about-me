import "./LanyardHardware.css";

/** Decorative parts shared by the Index badge and its opened archive. */
export function LanyardPin() {
  return <span className="lanyard-pin" aria-hidden="true" />;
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
