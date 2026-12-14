import { useEffect, useId, useRef, type CSSProperties } from "react";
import { HEART_PETAL } from "../data/heartPalette";
import { roomInk } from "./roomInk";
import { MacFiles } from "./MacFiles";
import { hotspots, type HotspotId } from "../data/hotspots";
import { HEART_PATH } from "../brand/heartPath";
import { hotspotText, useLanguage } from "../i18n";
import { setRoomDirectoryOpen, useFocusedRoom, useRoomDirectory } from "../interaction/studyStore";
import { useRoomDialog } from "./useRoomDialog";
import "./RoomNavigator.css";

// The lamp already has dedicated, accessible controls in the Room HUD.
const places = hotspots.filter((item) => item.id !== "lamp");
const chineseObjects: Partial<Record<HotspotId, string>> = {
  laptop: "麦金塔", phone: "手机", portfolio: "作品集", shelf: "书架",
  camera: "相机", board: "软木板", sketchbook: "速写本", materials: "材料",
  whiteboard: "白板", marshall: "音箱", posters: "海报墙", domi: "多米",
};

/** A quiet, keyboard-accessible way to find the actual objects in the room. */
export function RoomNavigator() {
  const { language } = useLanguage();
  const { focused, focus } = useFocusedRoom();
  const { open, setOpen } = useRoomDirectory();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const returnToTrigger = useRef(false);
  const previousFocus = useRef<HotspotId | null>(null);
  const titleId = useId();
  const { closeRef, onKeyDown } = useRoomDialog(open ? "room-index" : null, open, () => setOpen(false));
  const isZh = language === "zh";

  useEffect(() => () => setRoomDirectoryOpen(false), []);
  useEffect(() => {
    if (focused && open) setOpen(false);
    if (focused === "laptop") {
      backRef.current?.focus({ preventScroll: true });
      returnToTrigger.current = true;
    }
    if (previousFocus.current && !focused && returnToTrigger.current) {
      returnToTrigger.current = false;
      const frame = window.requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
      previousFocus.current = focused;
      return () => window.cancelAnimationFrame(frame);
    }
    previousFocus.current = focused;
  }, [focused, open, setOpen]);

  const visit = (id: HotspotId) => {
    returnToTrigger.current = true;
    setOpen(false);
    focus(id);
  };

  return (
    <div className="room-guide" data-focused={Boolean(focused)}>
      {focused === "laptop" && <MacFiles />}
      {focused === "laptop" && (
        <button className="room-guide__pull-back" type="button" ref={backRef} onClick={() => focus(null)}>
          <span className="room-back-arrow" aria-hidden="true">←</span> {isZh ? "回到房间" : "Back to room"}
        </button>
      )}
      <button ref={triggerRef} type="button" className="room-guide__trigger" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg className="room-guide__mark" viewBox="-155 -155 310 310" aria-hidden="true">
          {[0, 90, 180, 270].map((angle, index) => <path key={angle} style={{ "--petal": HEART_PETAL[index] } as CSSProperties} d={HEART_PATH} transform={`rotate(${angle})`} />)}
        </svg>
        {isZh ? "房间索引" : "Room index"}
        <span className="room-guide__arrow" aria-hidden="true">↗</span>
      </button>
      {open && <>
        <div className="room-guide__scrim" aria-hidden="true" onClick={() => setOpen(false)} />
        <section className="room-guide__sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}>
          <div className="room-guide__header">
            <div>
              <p>FOUR HEARTS / ROOM</p>
              <h2 id={titleId}>{isZh ? "去房间里看看" : "Look around the room"}</h2>
            </div>
            <button ref={closeRef} type="button" className="room-guide__close" aria-label={isZh ? "关闭房间索引" : "Close room index"} onClick={() => setOpen(false)}>×</button>
          </div>
          <p className="room-guide__hint">{isZh ? "选一件物品，走近看看。" : "Choose an object to move closer."}</p>
          <div className="room-guide__objects">
            {places.map((item) => {
              const localized = hotspotText(item.id, language, item);
              return (
                <button key={item.id} type="button" data-room-target={item.id} style={roomInk(item.id)} onClick={() => visit(item.id)}>
                  <span>{isZh ? chineseObjects[item.id] ?? localized.label : localized.label}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              );
            })}
          </div>
        </section>
      </>}
    </div>
  );
}
