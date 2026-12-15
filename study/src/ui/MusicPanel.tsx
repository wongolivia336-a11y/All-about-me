import { useEffect, useState, type CSSProperties } from "react";
import { phoneApps } from "../data/links";
import { setSpeakerPlaying, useMusicState, useSpeakerSource } from "../interaction/studyStore";
import { useLanguage } from "../i18n";
import { RoomSheet } from "./Panel";
import { useRoomVideo } from "./useRoomVideo";
import "./MusicPanel.css";

const records = [
  { song: "Northbound", artist: "", video: "", apple: "", label: "#e7a37a" },
  { song: "Some Candy Talking", artist: "The Jesus and Mary Chain", video: "oIIdLAQ3nvc", apple: "https://music.apple.com/us/song/1677555347", label: "#e49094" },
  { song: "Young Adult Friction", artist: "The Pains of Being Pure at Heart", video: "01ui9GR84OU", apple: "https://music.apple.com/us/song/1321216633", label: "#a0bfcf" },
  { song: "Tugboat", artist: "Dean & Britta · Live on KEXP", live: true, video: "r19X_o1KMIA", apple: "https://music.apple.com/us/song/310812579", label: "#afbc94" },
];

function playbackError(code: string | number, zh: boolean) {
  switch (code) {
    case 101:
    case 150: return zh ? "这首歌不允许嵌入播放，可以去 YouTube 听。" : "The owner disabled embedded playback. Open it on YouTube.";
    case 153: return zh ? "YouTube 没能识别本站，可在新窗口打开。" : "YouTube couldn’t identify this site. Open the video in a new tab.";
    case 100: return zh ? "这个视频已下架或设为私享，试试 Apple Music。" : "This video is private or no longer available. Try Apple Music.";
    case 403: return zh ? "YouTube 拒绝了播放请求，可以去原站听。" : "YouTube denied access. Open the original video.";
    case 5: return zh ? "当前浏览器没能播放这个视频，可以重试。" : "The browser couldn’t play this video. Try again.";
    case "timeout":
    case "api": return zh ? "连不上 YouTube，可以重试或听房间配乐。" : "Can’t reach YouTube. Retry or play the room track.";
    default: return zh ? "这里没能载入视频。可以重试，或去下面的平台听。" : "The video couldn’t load. Retry or open a link below.";
  }
}

const favourite = "My Little Underground";
const favouriteUrl = "https://music.apple.com/us/album/my-little-underground/1676759774?i=1676759995";

export function MusicPanel() {
  const { language, copy } = useLanguage();
  const zh = language === "zh";
  const { musicPlaying, musicUnavailable, setMusicPlaying, volume, setVolume } = useMusicState();
  const [selection, select] = useState(0);
  const current = records[selection];
  const video = useRoomVideo(current.video, current.song);
  const source = useSpeakerSource();
  const playing = current.video ? video.phase === "playing" : source === "loop";
  const [intro, end] = copy.musicBody.split(favourite);
  useEffect(() => {
    if (!current.video || !playing) return;
    setSpeakerPlaying("video", true);
    return () => setSpeakerPlaying("video", false);
  }, [current.video, playing]);
  const waiting = !!current.video && video.phase === "loading";
  const error = !!current.video && video.phase === "failed";
  const canPause = current.video ? playing || video.phase === "buffering" : musicPlaying;
  const netease = phoneApps.find(a => a.id === "netease");
  const pause = () => {
    video.pause();
    setMusicPlaying(false);
  };
  const play = (index: number) => {
    if (selection === index) {
      if (current.video) video.toggle();
      else setMusicPlaying(!musicPlaying);
    } else {
      pause();
      select(index);
      if (!index) setMusicPlaying(true);
    }
  };
  const action = waiting ? (zh ? "载入中" : "Loading") : error ? (zh ? "重试" : "Retry")
    : canPause ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play");
  const level = Math.round(volume * 100);

  return (
    <RoomSheet className="mixtape" kicker="Shoegaze · 09—11" title={zh ? "耳机里的秋天" : "Autumn in my headphones"}>
      {!current.video && <p className="panel__body">{intro}{end !== undefined && <>
        <a href={favouriteUrl} rel="noopener noreferrer" target="_blank" title="Apple Music"
          aria-label={favourite + " · Apple Music"} onClick={pause}>{favourite} ↗</a>{end}
      </>}</p>}
      <button className="mixtape__player" type="button" disabled={waiting} data-playing={playing}
        style={{ "--record-label": current.label } as CSSProperties}
        aria-label={(zh ? "唱片机 · " : "Turntable · ") + action + " " + current.song} onClick={() => play(selection)}>
        <span className="turntable" aria-hidden="true">
          <span className="turntable__platter">
            <span className="turntable__disc" key={selection}><span>0{selection + 1}</span></span>
          </span>
          <span className="turntable__arm" />
          <span className="turntable__led" />
        </span>
        <span className="mixtape__label">
          <strong lang="en">{current.song}</strong>
          <small>{current.video ? (current.live ? "YouTube · KEXP Live" : "YouTube") : (zh ? "原创房间配乐" : "Original room loop") + " · 0:48"}</small>
          <span className="mixtape__action">
            <svg aria-hidden="true" width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
              <path d={canPause ? "M2 1H5V11H2ZM7 1H10V11H7Z" : "M2 1L11 6L2 11Z"} />
            </svg>
            {action}
          </span>
        </span>
      </button>

      {current.video ? (
        <>
          <div ref={video.mount} className="mixtape__video" data-failed={error} data-error={video.errorCode} />
          <div role="status" className="mixtape__status">
            {error && playbackError(video.errorCode, zh)}
            {video.phase === "blocked" && (zh ? "点视频里的播放键继续。" : "Press play in the video to continue.")}
          </div>
          <div className="mixtape__links">
            <a href={"https://www.youtube.com/watch?v=" + current.video} target="_blank" rel="noopener noreferrer" onClick={pause}>YouTube ↗</a>
            {current.apple && <a href={current.apple} target="_blank" rel="noopener noreferrer" onClick={pause}>{current.live ? (zh ? "原版 · Apple Music" : "Original · Apple Music") : "Apple Music"} ↗</a>}
          </div>
        </>
      ) : (
        <>
          <label className="volume">
            <span className="volume__label">{copy.volume}</span>
            <input className="volume__slider" type="range" min={0} max={100} step={1} value={level}
              onChange={e => setVolume(Number(e.target.value) / 100)} aria-label={copy.volume} />
            <span className="volume__value">{level}</span>
          </label>
          {musicUnavailable && <p role="status" className="panel__note">
            {zh ? "房间配乐没能播放，请再试一次。" : "The room track didn’t start. Please try again."}
          </p>}
        </>
      )}

      <div className="mixtape__list">
        <h3>{zh ? "听单" : "Tracklist"} <span>Room + YouTube</span></h3>
        {records.map(({ song, artist, video: id, apple, live }, i) => (
          <div className="mixtape__row" key={song}>
            <button type="button" aria-current={i === selection ? "true" : undefined}
              disabled={waiting && i === selection} onClick={() => play(i)}
              aria-label={(i === selection ? action : zh ? "播放" : "Play") + " " + song + (id ? " · YouTube" : "")}>
              <span aria-hidden="true">0{i + 1}</span>
              <span><strong lang="en">{song}</strong>
                {id && <small lang="en">{artist}</small>}</span>
              <span aria-hidden="true">{i === selection && canPause ? "Ⅱ" : "▶"}</span>
            </button>
            {apple && <a href={apple} target="_blank" rel="noopener noreferrer" onClick={pause}
              aria-label={song + (live ? " · Galaxie 500" : "") + " · Apple Music"} title={live ? "Galaxie 500 · Apple Music" : "Apple Music"}>↗</a>}
          </div>
        ))}
      </div>
      {netease?.href && (
        <a className="panel__note-link" href={netease.href} target="_blank" rel="noreferrer" onClick={pause}>
          {copy.openPlaylist}
        </a>
      )}
    </RoomSheet>
  );
}
