import "./ZhenruLoading.css";

// A three-bay elevation. The ink layers are illustrative, not a progress meter.
export function ZhenruLoading({ message, standalone = false }: { message: string; standalone?: boolean }) {
  return (
    <span className={standalone ? "zr-drawing zr-drawing--standalone" : "zr-drawing"}
      id={standalone ? "quick-read-title" : undefined} role={standalone ? "status" : undefined}
      aria-hidden={standalone ? undefined : true}>
      <svg viewBox="0 0 320 154" aria-hidden="true" fill="none" stroke="currentColor" strokeLinejoin="round">
        <g strokeWidth=".8" strokeDasharray="4 4" opacity=".34">
          <path d="M13 135H307M13 65H307M160 3V148M58 36V147M262 36V147" />
        </g>
        <g className="zr-drawing__base" strokeWidth="1.6">
          <path pathLength="1" d="M30 135H290M45 135V126H275V135M39 126H281M125 126V130H120V135M195 126V130H200V135M125 130H195" />
        </g>
        <g className="zr-drawing__posts" strokeWidth="1.6">
          {[58, 122, 198, 262].map(x => (
            <path key={x} transform={`translate(${x} 0)`} d="M-7 126V122H7V126M-4 122V81H4V122" />
          ))}
        </g>
        <g className="zr-drawing__beams" strokeWidth="1.5">
          <path d="M45 77H275V81H45ZM39 66H281V69H39Z" />
          {[58, 90, 122, 160, 198, 230, 262].map(x => (
            <path key={x} transform={`translate(${x} 0)`} d="M-11 69L-9 73H-5L-3 77H3L5 73H9L11 69M-4 69V72H4V69" />
          ))}
        </g>
        <g className="zr-drawing__roof" strokeWidth="1.8">
          <path pathLength="1" d="M160 66H62Q37 66 17 52Q49 60 89 20M160 66H258Q283 66 303 52Q271 60 231 20" />
          <path pathLength="1" d="M17 52Q41 61 63 61H257Q279 61 303 52M79 13Q86 21 98 20H222Q234 21 241 13M85 19Q87 24 98 24H222Q233 24 235 19" />
          <path strokeWidth=".9" opacity=".63" d="M88 24Q73 44 49 60M232 24Q247 44 271 60M100 24L75 61M220 24L245 61M112 24L96 61M208 24L224 61M124 24L116 61M196 24L204 61M136 24L132 61M184 24L188 61M148 24L147 61M172 24L173 61M160 24V61" />
        </g>
      </svg>
      <span>{message}</span>
    </span>
  );
}
