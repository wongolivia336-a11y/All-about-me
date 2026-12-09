import type { HotspotId } from "./hotspots";

/**
 * Section copy. Replace the placeholder bodies with your own words — the
 * volumes here are roughly what the layout is designed for.
 */
export interface Section {
  title: string;
  kicker: string;
  body: string;
  items?: { title: string; meta: string }[];
  cta?: { label: string; href: string };
}

export const content: Partial<Record<HotspotId, Section>> = {
  laptop: {
    kicker: "Web · GitHub",
    title: "代码与网页",
    body: "GitHub 的数据是实时拉取的，每次打开都是当前状态。LinkedIn 只能静态跳转——它的公开 API 在 2015 年就关停了。",
  },
  phone: {
    kicker: "App",
    title: "我写的东西",
    body: "公众号、小红书、网易云——发布在哪儿，就从哪个图标进。这几个平台都不开放 API，所以是跳转，不是嵌入。",
  },
  portfolio: {
    kicker: "Portfolio",
    title: "完整作品集",
    body: "20 个跨页，四个项目。点开在页面内直接翻，也可以下载 PDF。",
  },
  shelf: {
    kicker: "Reading",
    title: "书单与笔记",
    body: "按阅读方向整理的一组经典书目线索，暂不代表个人阅读进度。",
  },
  camera: {
    kicker: "Photography",
    title: "摄影",
    body: "照片会在这里以一叠可翻阅的相片册呈现。具体照片暂留空位，等你提供素材后替换。",
  },
  board: {
    kicker: "About",
    title: "关于我",
    body: "软木板留给你的个人便签。等你提供内容后，我们再一起编辑和排布。",
  },
  // The music surface is MusicPanel, not the generic panel — but this entry
  // still has to exist, because the Index lists whatever `content` knows about.
  marshall: {
    kicker: "Music",
    title: "在听什么",
    body: "点音箱开始播放。歌单链接和音频文件都在 src/data/links.ts 和 public/audio/ 里配。",
  },
  posters: {
    kicker: "Cinema",
    title: "片单",
    body: "林奇、杨德昌、侯孝贤。墙上现在挂的是排版占位图——把海报文件放进 public/posters/，再在 data/films.ts 里填上路径就会自动替换。",
  },
  domi: {
    kicker: "Domi",
    title: "多米",
    body: "家里的猫。会呼吸、会眨眼、会到处看，戳她一下会甩尾巴。放一段 public/audio/domi-meow.mp3 进去，她就会叫——你的 cat-meow-gallery 里就有现成的录音。这一段留给你自己写。",
  },
  sketchbook: {
    kicker: "Sketchbook",
    title: "手稿",
    body: "现在先用空白纸页搭好翻阅方式；你的速写扫描件之后可以直接替换进来。",
  },
  materials: {
    kicker: "Materials",
    title: "材料样本",
    body: "铝、橡木、注塑件、羊毛、磨砂玻璃、釉面陶瓷。六片样本用的是同一套灯光，差别全部来自金属度、粗糙度、清漆层和透射——这盘东西同时也是这个房间材质系统的说明书。",
  },
  whiteboard: {
    kicker: "Research",
    title: "研究项目",
    body: "把作品库中已有的研究项目整理到同一块白板上，方便浏览不同主题与实践方向。",
  },
};
