import { phoneApps } from "../data/links";
import { useMusicState } from "../interaction/studyStore";
import { useLanguage } from "../i18n";
import { RoomSheet } from "./Panel";
import "./MusicPanel.css";

// Only the original room loop plays here. These records open at the publisher.
const records = [
  { song: "My Little Underground", artist: "The Jesus and Mary Chain", url: "https://music.apple.com/us/album/my-little-underground/1676759774?i=1676759995" },
  { song: "Young Adult Friction", artist: "The Pains of Being Pure at Heart", url: "https://music.apple.com/us/song/1321216633" },
  { song: "Tugboat", artist: "Galaxie 500", url: "https://music.apple.com/us/song/310812579" },
];

export function MusicPanel() {
  const { language, copy } = useLanguage();
  const zh = language === "zh";
  const { musicPlaying, musicUnavailable, setMusicPlaying, volume, setVolume } = useMusicState();
  const netease = phoneApps.find(a => a.id === "netease");
  const pause = () => setMusicPlaying(false);
  const action = musicPlaying ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play");
  const level = Math.round(volume * 100);

  return (
    <RoomSheet className="mixtape" kicker="Shoegaze · 09—11" title={zh ? "耳机里的秋天" : "Autumn in my headphones"}>
      <p className="panel__body">{copy.musicBody}</p>

      <button className="mixtape__player" type="button" data-playing={musicPlaying}
        aria-label={action + " Northbound"} onClick={() => setMusicPlaying(!musicPlaying)}>
        <span className="mixtape__disc" aria-hidden="true" />
        <span>
          <strong lang="en">Northbound</strong>
          <small>{zh ? "原创房间配乐" : "Original room loop"} · 0:48</small>
        </span>
        <span className="mixtape__action">
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <path d={musicPlaying ? "M2 1H5V11H2ZM7 1H10V11H7Z" : "M2 1L11 6L2 11Z"} />
          </svg>
          {action}
        </span>
      </button>

      <label className="volume">
        <span className="volume__label">{copy.volume}</span>
        <input className="volume__slider" type="range" min={0} max={100} step={1} value={level}
          onChange={e => setVolume(Number(e.target.value) / 100)} aria-label={copy.volume} />
        <span className="volume__value">{level}</span>
      </label>
      {musicUnavailable && <p role="status" className="panel__note">
        {zh ? "房间配乐没能播放，请再试一次。" : "The room track didn’t start. Please try again."}
      </p>}

      <div className="mixtape__list">
        <h3>{zh ? "延伸听单" : "More to listen to"} <span>Apple Music</span></h3>
        {records.map(({ song, artist, url }, i) => (
          <a key={song} href={url} target="_blank" rel="noreferrer" onClick={pause}
            aria-label={song + " · " + artist + " · Apple Music"}>
            <span aria-hidden="true">0{i + 1}</span>
            <span lang="en"><strong>{song}</strong><small>{artist}</small></span>
            <span aria-hidden="true">↗</span>
          </a>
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
