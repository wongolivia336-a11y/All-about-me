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
    kicker: "Macintosh",
    title: "桌面上的作品",
    body: "点开桌面上的图标，看看项目，也可以翻翻源码。",
  },
  phone: {
    kicker: "Contact",
    title: "找到我",
    body: "点一下图标，背面有我的二维码。",
  },
  portfolio: {
    kicker: "Portfolio",
    title: "作品集",
    body: "可以在这里翻页，也可以下载 PDF 慢慢看。",
  },
  shelf: {
    kicker: "Reading",
    title: "书架",
    body: "要是你在文学那一格找不到《空间的诗学》，去现象学那边看看。我把它放在了《存在与时间》旁边。",
  },
  camera: {
    kicker: "Photography",
    title: "相册",
    body: "相册里还没贴照片。",
  },
  board: {
    kicker: "About",
    title: "王心蕊",
    body: "我在同济读人工智能与数据设计。有一回听 Pieter Desmet 讲情绪，怕英语说不好，一个问题从上课憋到下课。后来帮大家拍了张合照，拍完倒问出口了。",
  },
  // The music surface is MusicPanel, not the generic panel — but this entry
  // still has to exist, because the Index lists whatever `content` knows about.
  marshall: {
    kicker: "Music",
    title: "耳机里",
    body: "从九月入学到十一月起风，我的耳机里几乎只剩下盯鞋。去听 The Jesus and Mary Chain 那晚，偏偏没听到最喜欢的《My Little Underground》。",
  },
  posters: {
    kicker: "Cinema",
    title: "片单",
    body: "写《血日》时，我让一台老电视换了个台。沙沙声过去，是《一一》里的洋洋在跟婆婆说话。",
  },
  domi: {
    kicker: "Domi",
    title: "多米",
    body: "我叫多米，住在王心蕊家。你想先听她的事，还是我的？",
  },
  sketchbook: {
    kicker: "Sketchbook",
    title: "速写本",
    body: "人物原稿、蓝线练习和项目里的信息架构图。",
  },
  materials: {
    kicker: "Materials",
    title: "六片材料",
    body: "铝、橡木、塑料、羊毛、磨砂玻璃和釉面陶瓷。同一盏灯照过去，铝片亮了一道边，羊毛把光含住了。",
  },
  whiteboard: {
    kicker: "Research",
    title: "白板",
    body: "从一封家书里能读出多少人的名字？站在真如寺大殿里，抬头看见的又是哪一层屋顶？",
  },
};
