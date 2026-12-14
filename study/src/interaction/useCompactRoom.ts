import { useEffect, useState } from "react";

// A phone on its side is still a touch device, even when it is wider than a tablet breakpoint.
export const COMPACT_ROOM_QUERY = "(max-width: 720px), (max-height: 500px) and (pointer: coarse)";

export function useCompactRoom() {
  const [compact, setCompact] = useState(() => window.matchMedia(COMPACT_ROOM_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(COMPACT_ROOM_QUERY);
    const sync = () => setCompact(query.matches);
    sync();
    if (query.addEventListener) {
      query.addEventListener("change", sync);
      return () => query.removeEventListener("change", sync);
    }
    // Older iOS webviews expose the original MediaQueryList API only.
    query.addListener(sync);
    return () => query.removeListener(sync);
  }, []);
  return compact;
}
