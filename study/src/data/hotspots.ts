import { DESK_TOP_Y, LEFT_WALL_X, WINDOW_OPENING, layout } from "../scene/layout";

/**
 * The navigation model of the whole site: every piece of content lives on a
 * physical object, and every object owns a real URL. Add an entry here and it
 * joins the hover labels, the camera choreography and the index fallback.
 *
 * Camera poses are derived from `scene/layout.ts` rather than hand-typed, so
 * sliding an object across the desk brings its close-up along with it.
 */
export type HotspotId =
  | "laptop"
  | "phone"
  | "portfolio"
  | "shelf"
  | "camera"
  | "board"
  | "marshall"
  | "posters"
  | "domi"
  | "sketchbook"
  | "materials"
  | "whiteboard"
  | "window"
  | "lamp";

type Vec3 = [number, number, number];

export interface Hotspot {
  id: HotspotId;
  /** shown on hover, in the room */
  label: string;
  /** one line of what it holds */
  blurb: string;
  path: string;
  /** camera position when this object is focused */
  cam: Vec3;
  /** what the camera looks at */
  target: Vec3;
}

// Match the standalone Chisel study's centered, wider room overview.
export const HOME_CAM: Vec3 = [5.3, 3.9, 5.8];
export const HOME_TARGET: Vec3 = [0, 1.25, -0.05];

const at = (
  base: readonly [number, number, number],
  lift: number,
  offset: Vec3,
): { cam: Vec3; target: Vec3 } => {
  const target: Vec3 = [base[0], base[1] + lift, base[2]];
  return {
    target,
    cam: [target[0] + offset[0], target[1] + offset[1], target[2] + offset[2]],
  };
};

// The dial sits slightly right/front of the lamp's centre after its 0.2rad
// base rotation. Keeping the target here makes direct manipulation feel like
// the camera is arriving at the control, rather than merely at the lamp.
const lampDialTarget: Vec3 = [
  layout.lamp.pos[0] + 0.04,
  layout.lamp.pos[1] + 0.04,
  layout.lamp.pos[2] + 0.018,
];

export const hotspots: Hotspot[] = [
  {
    id: "laptop",
    label: "Macintosh",
    blurb: "打开作品和源码",
    path: "/work",
    // Frame the CRT screen so the live desktop remains easy to read.
    ...at([
      layout.laptop.pos[0] + Math.sin(layout.laptop.rotY) * 0.155,
      DESK_TOP_Y + 0.255,
      layout.laptop.pos[2] + Math.cos(layout.laptop.rotY) * 0.155,
    ], 0, [0, 0.045, 0.49]),
  },
  {
    id: "phone",
    label: "手机",
    blurb: "微信、小红书、网易云",
    path: "/app",
    ...at(layout.phone.pos, 0.01, [0, 0.3, 0.13]),
  },
  {
    id: "portfolio",
    label: "作品集",
    blurb: "翻页或下载 PDF",
    path: "/portfolio",
    ...at(layout.portfolio.pos, 0.01, [0, 0.36, 0.21]),
  },
  {
    id: "shelf",
    label: "书架",
    blurb: "书单和随手记下的几句话",
    path: "/reading",
    ...at([layout.shelf.pos[0], 0, layout.shelf.pos[2]], 1.0, [1.05, 0.15, 0.28]),
  },
  {
    id: "camera",
    label: "相机",
    blurb: "翻相册",
    path: "/photography",
    ...at(layout.camera.pos, 0.05, [0.2, 0.15, 0.36]),
  },
  {
    id: "board",
    label: "软木板",
    blurb: "关于王心蕊",
    path: "/about",
    ...at(layout.board.pos, 0, [0, 0.05, 0.75]),
  },
  {
    id: "sketchbook",
    label: "速写本",
    blurb: "翻一翻速写本",
    path: "/sketchbook",
    ...at(layout.sketchbook.pos, 0.02, [0, 0.32, 0.2]),
  },
  {
    id: "materials",
    label: "材料",
    blurb: "同一盏灯下的六片样本",
    path: "/make",
    ...at(layout.tray.pos, 0.02, [0, 0.24, 0.18]),
  },
  {
    id: "whiteboard",
    label: "白板",
    blurb: "研究项目",
    path: "/research",
    ...at(layout.whiteboard.pos, 0, [0, 0, 1.25]),
  },
  {
    id: "marshall",
    label: "音箱",
    blurb: "我听的歌",
    path: "/music",
    ...at(layout.marshall.pos, 0.07, [0.12, 0.2, 0.36]),
  },
  {
    id: "posters",
    label: "海报墙",
    blurb: "三位导演，九部电影",
    path: "/cinema",
    ...at(layout.posters.pos, 0, [0, 0, 1.4]),
  },
  {
    id: "domi",
    label: "多米",
    blurb: "和我家的猫聊聊",
    path: "/domi",
    // Include the seat and tail in the portrait; leave room for the DOM panel.
    ...at([layout.chair.pos[0] + 0.13, 0.56, layout.chair.pos[2]], 0.1, [-0.57, 0.25, 0.91]),
  },
  {
    id: "window",
    label: "窗户",
    blurb: "glassaha · 擦一擦玻璃上的雾",
    path: "/window",
    ...at([LEFT_WALL_X, WINDOW_OPENING.bottom, WINDOW_OPENING.centerZ],
      WINDOW_OPENING.height / 2, [3.24, .22, .36]),
  },
  {
    id: "lamp",
    label: "台灯",
    blurb: "调节亮度",
    path: "/",
    target: lampDialTarget,
    cam: [lampDialTarget[0] + 0.3, lampDialTarget[1] + 0.19, lampDialTarget[2] + 0.46],
  },
];

export const hotspotById = (id: HotspotId) => hotspots.find((h) => h.id === id)!;

export const hotspotByPath = (path: string) =>
  hotspots.find((h) => h.path === path && h.path !== "/");
