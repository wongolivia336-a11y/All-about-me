import { useEffect, useRef, useState } from "react";

type Player = {
  playVideo(): void;
  pauseVideo(): void;
  getIframe(): HTMLIFrameElement;
  destroy(): void;
};
interface YouTube {
  Player: new (host: HTMLElement, options: {
    videoId: string;
    width: string;
    height: string;
    playerVars: { origin: string; playsinline: 1; autoplay: 1; rel: 0 };
    events: {
      onReady(): void;
      onStateChange(event: { data: number }): void;
      onError(event: { data: number }): void;
      onAutoplayBlocked(): void;
    };
  }) => Player;
}
type Host = Window & { YT?: YouTube; onYouTubeIframeAPIReady?: () => void };
type Phase = "loading" | "ready" | "playing" | "buffering" | "blocked" | "failed";

let pending: Promise<YouTube> | undefined;

// No third-party scripts, requests or cookies until a listener chooses a video.
function loadApi() {
  const host = window as Host;
  if (host.YT?.Player) return Promise.resolve(host.YT);
  if (pending) return pending;
  pending = new Promise<YouTube>((resolve, reject) => {
    const previous = host.onYouTubeIframeAPIReady;
    const script = document.createElement("script");
    const timeout = window.setTimeout(fail, 12000);
    function cleanup() {
      window.clearTimeout(timeout);
      script.onerror = null;
      host.onYouTubeIframeAPIReady = previous;
    }
    function fail() {
      cleanup();
      script.remove();
      pending = undefined;
      reject(new Error("YouTube IFrame API unavailable"));
    }
    host.onYouTubeIframeAPIReady = () => {
      if (!host.YT?.Player) return fail();
      cleanup();
      resolve(host.YT);
      previous?.();
    };
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = fail;
    document.head.append(script);
  });
  return pending;
}

// https://developers.google.com/youtube/iframe_api_reference
// The official player must remain visible. Destroy it when the room panel closes.
export function useRoomVideo(videoId: string, title: string) {
  const mount = useRef<HTMLDivElement>(null);
  const player = useRef<Player | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [errorCode, setErrorCode] = useState<number | string>("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const root = mount.current;
    if (!root || !videoId) return;
    let disposed = false;
    let timer: number | undefined;
    const set = (value: Phase) => { if (!disposed) setPhase(value); };
    const close = () => {
      disposed = true;
      window.clearTimeout(timer);
      player.current?.destroy();
      player.current = null;
      root.replaceChildren();
    };
    const fail = (code: string | number) => {
      if (disposed) return;
      setErrorCode(code);
      setPhase("failed");
      close();
    };
    setPhase("loading");
    setErrorCode("");
    root.closest(".mixtape")?.scrollTo(0, 0);
    loadApi().then(api => {
      if (disposed) return;
      timer = window.setTimeout(() => fail("timeout"), 14000);
      const slot = document.createElement("div");
      root.append(slot);
      player.current = new api.Player(slot, {
        videoId, width: "100%", height: "100%",
        playerVars: { origin: window.location.origin, autoplay: 1, playsinline: 1, rel: 0 },
        events: {
          onReady() {
            window.clearTimeout(timer);
            set("ready");
          },
          onAutoplayBlocked: () => set("blocked"),
          onError: ({ data }) => fail(data),
          onStateChange({ data }) {
            set(data === 1 ? "playing" : data === 3 ? "buffering" : "ready");
          },
        },
      });
      player.current.getIframe().title = title + " · YouTube";
    }).catch(() => fail("api"));
    return close;
  }, [videoId, title, attempt]);

  return {
    mount,
    phase,
    errorCode,
    pause: () => player.current?.pauseVideo?.(),
    toggle: () => {
      if (phase === "failed") setAttempt(n => n + 1);
      else if (phase === "playing" || phase === "buffering") player.current?.pauseVideo();
      else player.current?.playVideo();
    },
  };
}
