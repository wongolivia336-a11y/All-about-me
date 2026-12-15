import { lazy, Suspense } from "react";
import { useFocusedRoom } from "../interaction/studyStore";
import { CinemaPanel } from "./CinemaPanel";
import { GlassControls } from "./GlassControls";
import { MusicPanel } from "./MusicPanel";
import { DomiChat } from "./DomiChat";
import { Panel } from "./Panel";
import { PhonePanel } from "./PhonePanel";
import { PortfolioViewer } from "./PortfolioViewer";

const ReadingPanel = lazy(() => import("./ReadingPanel").then((module) => ({ default: module.ReadingPanel })));
const ResearchPanel = lazy(() => import("./ResearchPanel").then((module) => ({ default: module.ResearchPanel })));
const SketchShelf = lazy(() => import("./SketchShelf").then((module) => ({ default: module.SketchShelf })));
const RoomPageFlip = lazy(() => import("./RoomPageFlip").then((module) => ({ default: module.RoomPageFlip })));

/**
 * Picks the content surface for whatever the camera is pushed into.
 * Objects with real behaviour get their own component; the rest fall through
 * to the generic panel driven by `data/content.ts`.
 */
export function Surface() {
  const { focused } = useFocusedRoom();
  if (!focused) return null;

  switch (focused) {
    case "portfolio":
      return <PortfolioViewer />;
    case "shelf":
      return <Suspense fallback={null}><ReadingPanel /></Suspense>;
    case "camera":
      return <Suspense fallback={null}><RoomPageFlip /></Suspense>;
    case "sketchbook":
      return <Suspense fallback={null}><SketchShelf /></Suspense>;
    case "whiteboard":
      return <Suspense fallback={null}><ResearchPanel /></Suspense>;
    case "window":
      return <GlassControls />;
    case "laptop":
      // Laptop UI lives on the physical display in the 3D scene.
      return null;
    case "domi":
      return <DomiChat />;
    case "phone":
      return <PhonePanel />;
    case "marshall":
      return <MusicPanel />;
    case "posters":
      return <CinemaPanel />;
    default:
      return <Panel />;
  }
}
