export const collections = ["work", "research", "make", "journal"] as const;

export type Collection = (typeof collections)[number];

export const themes = ["build", "question", "play", "keep"] as const;

export type ThemeId = (typeof themes)[number];

export type ContentStatus = "published" | "prototype" | "draft" | "private";

export type ContentType = "project" | "research" | "experiment" | "object";

export interface ArchiveLink {
  label: string;
  url: string;
}

export interface ArchiveEntry {
  id: string;
  title: string;
  collection: Collection;
  primaryTheme: ThemeId;
  secondaryThemes: readonly ThemeId[];
  type: ContentType;
  status: ContentStatus;
  year: number;
  summary: string;
  links: readonly ArchiveLink[];
  cover?: string;
  detailCover?: string;
  coverKind?: "conceptual" | "documentary";
  tags: readonly string[];
  /** Stable order for the complete project index and Macintosh desktop. */
  portfolioOrder?: number;
  desktopIcon?: string;
  featured?: boolean;
  /** Edit only these ranks to reorder the equal Index slots. URLs and the Mac use independent keys. */
  featuredOrder?: number;
}

export const collectionLabels: Record<Collection, string> = {
  work: "Work",
  research: "Research",
  make: "Make",
  journal: "Journal",
};

/**
 * Publicly shareable projects only. This is the single source of truth for the
 * Index, four theme worlds, and Macintosh project desk; room-only objects stay out.
 */
export const library: readonly ArchiveEntry[] = [
  {
    id: "bioaz-agent-workbench",
    title: "BioAZ Agent Workbench",
    collection: "work",
    primaryTheme: "build",
    secondaryThemes: ["question"],
    type: "project",
    status: "published",
    year: 2026,
    summary: "在这版原型里，DMPK 报价可以逐项核算，AI 起草的肿瘤报告交给专家复核。",
    cover: "/portfolio/mono/01_bioaz-research_wide.png",
    detailCover: "/portfolio/mono/01_bioaz-research.png",
    coverKind: "conceptual",
    tags: ["AI products", "Agent workflow", "Prototype"],
    portfolioOrder: 1,
    desktopIcon: "/images/projects/icons/mac-1bit/bioaz-agent-workbench.png",
    featured: true,
    featuredOrder: 1,
    links: [
      { label: "打开原型", url: "https://prototype-bioaz-agent-workbench.vercel.app" },
      {
        label: "GitHub",
        url: "https://github.com/wongolivia336-a11y/bioaz-agent-workbench",
      },
      { label: "报价源码", url: "https://github.com/wongolivia336-a11y/dmpk-agent" },
      { label: "报告原型", url: "https://tumor-report-agent-prototype.vercel.app" },
      { label: "报告源码", url: "https://github.com/wongolivia336-a11y/tumor-report-agent-prototype-" },
      { label: "邀请函", url: "https://bio-az-invitation-template.vercel.app" },
    ],
  },
  {
    id: "healther",
    title: "Healther",
    collection: "work",
    primaryTheme: "build",
    secondaryThemes: ["question"],
    type: "project",
    status: "published",
    year: 2026,
    summary: "本地优先的长期健康管理工具：提醒、记录、报告整理与可信科普。",
    cover: "/portfolio/mono/07_healther-daily_wide.png",
    detailCover: "/portfolio/mono/07_healther-daily.png",
    coverKind: "conceptual",
    tags: ["Health", "Local-first", "Product system"],
    portfolioOrder: 12,
    desktopIcon: "/images/projects/icons/mac-1bit/healther.png",
    links: [{ label: "GitHub", url: "https://github.com/wongolivia336-a11y/healther" }],
  },
  {
    id: "meow-gallery",
    title: "meow gallery",
    collection: "make",
    primaryTheme: "play",
    secondaryThemes: ["keep"],
    type: "experiment",
    status: "published",
    year: 2026,
    summary: "一只可以留在桌面上的小猫，用轻量的互动和猫叫陪你停一会儿。",
    cover: "/portfolio/mono/04_meow-gallery-cat_wide.png",
    detailCover: "/portfolio/mono/04_meow-gallery-cat.png",
    coverKind: "conceptual",
    tags: ["Creative technology", "Sound", "Personal experiment"],
    portfolioOrder: 11,
    desktopIcon: "/images/projects/icons/mac-1bit/meow-gallery.png",
    links: [
      { label: "打开作品", url: "https://domi-meow-gallery.vercel.app" },
      {
        label: "GitHub",
        url: "https://github.com/wongolivia336-a11y/cat-meow-gallery",
      },
    ],
  },
  {
    id: "knock-knock",
    title: "KNOCK KNOCK",
    collection: "make",
    primaryTheme: "play",
    secondaryThemes: ["build"],
    type: "experiment",
    status: "published",
    year: 2026,
    summary: "陪伴机器人该等多久再回应？我用灯光和声音试了试。",
    cover: "/portfolio/mono/02_knock-knock-presence_wide.png",
    detailCover: "/portfolio/mono/02_knock-knock-presence.png",
    coverKind: "conceptual",
    tags: ["Interaction", "Light", "Companion robot"],
    portfolioOrder: 2,
    desktopIcon: "/images/projects/icons/mac-1bit/knock-knock.png",
    featured: true,
    featuredOrder: 2,
    links: [
      { label: "打开作品", url: "https://knockknock-theta.vercel.app" },
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/knockknock" },
    ],
  },
  {
    id: "zhang-zao",
    title: "镜子的两面",
    collection: "research",
    primaryTheme: "question",
    secondaryThemes: ["play"],
    type: "research",
    status: "published",
    year: 2026,
    summary: "古典意象如何进入现代经验的多维文本可视化研究。",
    cover: "/portfolio/mono/06_mirror-two-sides_wide.png",
    detailCover: "/portfolio/mono/06_mirror-two-sides.png",
    coverKind: "conceptual",
    tags: ["Research", "Text visualization", "Culture"],
    portfolioOrder: 10,
    desktopIcon: "/images/projects/icons/mac-1bit/mirror-two-sides.png",
    links: [{ label: "打开研究", url: "https://zhangzao.vercel.app" }],
  },
  {
    id: "qiaopi",
    title: "潮来有信",
    collection: "research",
    primaryTheme: "question",
    secondaryThemes: ["keep"],
    type: "research",
    status: "published",
    year: 2026,
    summary: "我们画了三张海报，跟着一封家书和一笔汇款，从南洋回到潮汕。",
    cover: "/portfolio/mono/03_qiaopi-letter_wide.png",
    detailCover: "/portfolio/qiaopi/page-1.jpg",
    coverKind: "conceptual",
    tags: ["Data story", "Archive", "Geography"],
    portfolioOrder: 3,
    desktopIcon: "/images/projects/icons/mac-1bit/qiaopi-letter.png",
    featured: true,
    featuredOrder: 3,
    links: [
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/qiaopi" },
    ],
  },
  {
    id: "peekaboo",
    title: "Peekaboo",
    collection: "make",
    primaryTheme: "play",
    secondaryThemes: ["question", "keep"],
    type: "project",
    status: "published",
    year: 2026,
    summary: "将袁哲生小说《寂寞的游戏》转译为一部影像作品。",
    tags: ["Film", "Literary adaptation", "Moving image"],
    portfolioOrder: 4,
    desktopIcon: "/images/projects/icons/mac-1bit/peekaboo.svg",
    links: [{ label: "GitHub", url: "https://github.com/wongolivia336-a11y/peekaboo" }],
  },
  {
    id: "zhenru-temple",
    title: "Zhenru Temple",
    collection: "make",
    primaryTheme: "build",
    secondaryThemes: ["play", "question"],
    type: "project",
    status: "published",
    year: 2026,
    summary: "真如寺大殿里，抬头看见的顶心和殿外的屋脊错开了。带着这个疑问，我从三维模型回到修缮图纸和工匠留在木头上的字。",
    tags: ["Architectural history", "Archival research", "3D modeling"],
    portfolioOrder: 5,
    desktopIcon: "/images/projects/icons/mac-1bit/zhenru-temple.svg",
    links: [
      { label: "打开研究", url: "https://zhenru-temple.vercel.app" },
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/zhenru-temple" },
    ],
  },
  {
    id: "so-shaped",
    title: "Sown & Shaped",
    collection: "work",
    primaryTheme: "build",
    secondaryThemes: ["play", "keep"],
    type: "project",
    status: "prototype",
    year: 2026,
    summary: "一间用植物材料做日用品的概念商店，从平渡的原料讲到手边的器物。",
    tags: ["Independent store", "Brand", "E-commerce"],
    portfolioOrder: 6,
    desktopIcon: "/images/projects/icons/mac-1bit/so-shaped.svg",
    links: [
      { label: "打开作品", url: "https://sown-shaped.vercel.app" },
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/Sown-Shaped" },
    ],
  },
  {
    id: "gama-qgis",
    title: "Gamma QGIS",
    collection: "research",
    primaryTheme: "question",
    secondaryThemes: ["build", "play"],
    type: "research",
    status: "published",
    year: 2026,
    summary: "以大学路为场域，结合 Grasshopper 与街道智能体，研究街道环境和城市生活。",
    tags: ["University Road", "Grasshopper", "Street agents"],
    portfolioOrder: 7,
    desktopIcon: "/images/projects/icons/mac-1bit/gamma-qgis.svg",
    links: [
      { label: "打开研究", url: "https://daxueroad.vercel.app" },
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/gama-QGIS" },
    ],
  },
  {
    id: "glassaha",
    title: "glassaha",
    collection: "make",
    primaryTheme: "play",
    secondaryThemes: ["build"],
    type: "experiment",
    status: "published",
    year: 2026,
    summary: "围绕雾面玻璃视觉展开的一组前端实验，研究透明、模糊与层次如何回应交互。",
    tags: ["Frontend", "Frosted glass", "Visual experiment"],
    portfolioOrder: 8,
    desktopIcon: "/images/projects/icons/mac-1bit/glassaha.svg",
    links: [
      { label: "打开作品", url: "https://glass-aha.vercel.app" },
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/glass-aha" },
    ],
  },
  {
    id: "psychologist-cafe",
    title: "Philosopher’s Café",
    collection: "make",
    primaryTheme: "question",
    secondaryThemes: ["keep", "play"],
    type: "project",
    status: "published",
    year: 2026,
    summary: "拍一张独自吃的饭。和一位 AI 哲学家聊几句，桌上的插画也跟着慢慢上色。",
    tags: ["AI", "Conversation", "Dining"],
    portfolioOrder: 9,
    desktopIcon: "/images/projects/icons/mac-1bit/psychologist-cafe.svg",
    links: [
      { label: "打开作品", url: "https://psychologist-cafe.vercel.app" },
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/Psychologist-Cafe" },
    ],
  },
  {
    id: "a-box-of-days",
    title: "A Box of Days",
    collection: "make",
    primaryTheme: "keep",
    secondaryThemes: [],
    type: "experiment",
    status: "published",
    year: 2026,
    summary: "拆开一颗手绘巧克力，把今天的心情写进糖纸里。",
    tags: ["Calendar", "Drawing", "PWA"],
    portfolioOrder: 13,
    desktopIcon: "/images/projects/icons/mac-1bit/a-box-of-days.svg",
    links: [
      { label: "打开作品", url: "https://boxof-three.vercel.app" },
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/A-BOX-of-days" },
    ],
  },
  {
    id: "memo-garden",
    title: "MEMO Garden",
    collection: "make",
    primaryTheme: "play",
    secondaryThemes: [],
    type: "project",
    status: "prototype",
    year: 2026,
    summary: "在街上捡起一段别人留下的声音，也可以录一句话，留给下一个经过这里的人。",
    tags: ["Sound", "Mini program", "Hardware"],
    portfolioOrder: 14,
    desktopIcon: "/images/projects/icons/mac-1bit/memo-garden.svg",
    links: [
      { label: "打开作品", url: "https://ai-builer-context.vercel.app" },
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/ai-builer-context" },
    ],
  },
  {
    id: "activity-atlas",
    title: "Activity Atlas",
    collection: "research",
    primaryTheme: "question",
    secondaryThemes: [],
    type: "research",
    status: "prototype",
    year: 2026,
    summary: "同济用户研究课上的一次练习。从一条疑似需求倒推触发它的活动。事件由规则模拟生成，需求还得向真实的人求证。",
    tags: ["User research", "Simulation"],
    portfolioOrder: 15,
    desktopIcon: "/images/projects/icons/mac-1bit/activity-atlas.svg",
    links: [
      { label: "打开研究", url: "https://activity-atlas.vercel.app" },
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/activity-atlas" },
    ],
  },
  {
    id: "olivia-skills",
    title: "Olivia Skills",
    collection: "work",
    primaryTheme: "build",
    secondaryThemes: [],
    type: "experiment",
    status: "published",
    year: 2026,
    summary: "把做幻灯片时反复用到的办法写成工具。一套留给橘红色的鼠绘涂鸦，一套用来排研究图表。",
    tags: ["Creative tools", "Editorial design"],
    portfolioOrder: 16,
    desktopIcon: "/images/projects/icons/mac-1bit/olivia-skills.svg",
    links: [
      { label: "GitHub", url: "https://github.com/wongolivia336-a11y/Olivia-skills" },
    ],
  },
  {
    id: "film-shelf",
    title: "Film shelf / 片单",
    collection: "journal",
    primaryTheme: "keep",
    secondaryThemes: ["question"],
    type: "object",
    status: "prototype",
    year: 2026,
    summary: "A small shelf for returning to Lynch, Yang Dechang and Hou Hsiao-hsien.",
    cover: "/portfolio/mono/05_film-shelf_wide.png",
    detailCover: "/portfolio/mono/05_film-shelf.png",
    coverKind: "conceptual",
    tags: ["Cinema", "Film notes", "Room object"],
    links: [],
  },
];

export const entriesFor = (collection: Collection) =>
  library.filter((entry) => entry.collection === collection);

export const visibleEntries = library.filter(
  (entry) => entry.status === "published" || entry.status === "prototype",
);

export const featuredEntries = visibleEntries
  .filter((entry) => entry.featured)
  .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99));
export const allProjectEntries = visibleEntries
  .filter((entry) => entry.portfolioOrder !== undefined)
  .sort((a, b) => (a.portfolioOrder ?? 99) - (b.portfolioOrder ?? 99));
