/* oxlint-disable react/only-export-components -- this module intentionally owns the language context and its copy helpers. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import type { ArchiveEntry, Collection, ContentStatus, ContentType, ThemeId } from "./data/library";
import { themeConfig } from "./data/themeConfig";
import { content, type Section } from "./data/content";
import type { HotspotId } from "./data/hotspots";

export type Language = "en" | "zh";

export interface Copy {
  language: string;
  switchToEnglish: string;
  switchToChinese: string;
  navigation: string;
  openNavigation: string;
  closeNavigation: string;
  navWorlds: string;
  navWork: string;
  navJournal: string;
  navAbout: string;
  contact: string;
  archiveAria: string;
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  socialLinkLead: string;
  socialLinksLabel: string;
  linkedinContact: string;
  officialAccountContact: string;
  wechatContact: string;
  xiaohongshuContact: string;
  phoneContact: string;
  contactLinkPending: string;
  seeSelected: string;
  startConversation: string;
  backToArchive: string;
  backToWorld: string;
  backToIndex: string;
  noPublishedEntries: string;
  practiceEyebrow: string;
  selectedWorks: string;
  selectedWorksDescription: string;
  allProjectsEyebrow: string;
  allProjects: string;
  allProjectsDescription: string;
  viewAllProjects: string;
  closeProjectArchive: string;
  aboutPathsLabel: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutBody: string;
  journalEyebrow: string;
  journalTitle: string;
  journalDescription: string;
  journalFeatured: string;
  journalIndex: string;
  journalPublishedCount: string;
  journalTopics: string;
  journalDevelopmentLabel: string;
  journalAwaiting: string;
  journalEmptyTitle: string;
  journalEmptyBody: string;
  journalNoEntries: string;
  journalPaperHint: string;
  journalBallHint: string;
  journalPaperAlt: string;
  journalPaperInstructions: string;
  journalPaperLoading: string;
  journalPaperError: string;
  journalPaperFlat: string;
  journalPaperHolding: string;
  journalPaperCreased: string;
  journalPaperCrumpled: string;
  journalSourceLabel: string;
  journalEssayLabel: string;
  journalPaperSelected: string;
  journalPaperOpen: string;
  journalPaperBack: string;
  journalArticlePending: string;
  journalOpenOriginal: string;
  journalArticleLoading: string;
  journalArticleLoadError: string;
  journalRead: string;
  journalBack: string;
  journalCollectLink: string;
  openLine: string;
  exploreRoom: string;
  projectTags: string;
  conceptualCaption: string;
  noPublicCover: string;
  overview: string;
  overviewAll: string;
  overviewAria: string;
  themeNavigation: string;
  themeGroup: string;
  selectTheme: string;
  fourThemeIndex: string;
  questionPageTitle: string;
  portfolioMapAria: string;
  privateIndex: string;
  seeProject: string;
  focusTheme: string;
  noThemeCover: string;
  exploreProject: string;
  enterWorld: string;
  worldNavigation: string;
  viewAllTheme: string;
  selectLeafHint: string;
  overviewTitle: string;
  overviewDescription: string;
  currentTheme: string;
  focusAnnouncement: string;
  overviewAnnouncement: string;
  enterRoom: string;
  returnToIndex: string;
  loadingRoom: string;
  roomLoadError: string;
  retry: string;
  loaderForming: string;
  loaderReady: string;
  loaderProgress: string;
  lampBrightness: string;
  turnLampOn: string;
  turnLampOff: string;
  tactileOn: string;
  tactileOff: string;
  closePanel: string;
  musicTitle: string;
  musicBody: string;
  play: string;
  pause: string;
  volume: string;
  audioMissing: string;
  openPlaylist: string;
  playlistMissing: string;
  musicRights: string;
  githubRateLimit: string;
  githubLoading: string;
  githubOpen: string;
  emailContact: string;
  linkedinMissing: string;
  githubRepos: string;
  githubFollowers: string;
  githubTitle: string;
  githubKicker: string;
  musicKicker: string;
  cinemaKicker: string;
  phoneKicker: string;
  portfolioKicker: string;
  resumeEyebrow: string;
  resumeTitle: string;
  experienceLabel: string;
  educationLabel: string;
  selectedWorkLabel: string;
  backToTop: string;
  experienceTitle: string;
  experienceBody: string;
  educationTitle: string;
  educationBody: string;
  selectedWorkTitle: string;
  selectedWorkBody: string;
  openExperience: string;
  openEducation: string;
  browseSelectedWork: string;
  quickReadBack: string;
  shuffleCards: string;
  cinemaBody: string;
  cinemaTitle: string;
  posterFallback: string;
  phoneLinksMissing: string;
  phoneCardReveal: string;
  phoneCardHide: string;
  phoneQrAlt: string;
  phoneSources: string;
  phoneTitle: string;
  phoneBody: string;
  portfolioTitle: string;
  portfolioLoadError: string;
  portfolioLoading: string;
  previousPage: string;
  nextPage: string;
  jumpToPage: string;
  jumpPageSuffix: string;
  themeType: Record<ContentType, string>;
  themeStatus: Record<ContentStatus, string>;
}

const translations: Record<Language, Copy> = {
  en: {
    language: "Language",
    switchToEnglish: "Switch language to English",
    switchToChinese: "切换语言为中文",
    navigation: "Main navigation",
    openNavigation: "Open navigation",
    closeNavigation: "Close navigation",
    navWorlds: "Worlds",
    navWork: "Work",
    navJournal: "Journal",
    navAbout: "About",
    contact: "Contact",
    archiveAria: "Olivia Wong / Four Hearts personal archive",
    heroEyebrow: "Design engineer / AI products / creative technology",
    heroTitle: "Olivia Wong.",
    heroLead: "I design for the space between technology and being human.",
    socialLinkLead: "Ideas, collaborations, or a simple hello — I'd love to hear from you.",
    socialLinksLabel: "Social and contact links",
    linkedinContact: "Open LinkedIn profile",
    officialAccountContact: "Open WeChat Official Account",
    wechatContact: "Open WeChat contact",
    xiaohongshuContact: "Open Xiaohongshu profile",
    phoneContact: "Call Olivia",
    contactLinkPending: "Link not added yet",
    seeSelected: "See selected work ↓",
    startConversation: "Start a conversation ↗",
    backToArchive: "← Back to archive",
    backToWorld: "Back to world",
    backToIndex: "← Back to Living Index",
    noPublishedEntries: "No published entries for this theme yet.",
    practiceEyebrow: "A cross-section of the practice",
    selectedWorks: "Selected works",
    selectedWorksDescription: "Three starting points across product, inquiry and interaction.",
    allProjectsEyebrow: "The complete index",
    allProjects: "All projects",
    allProjectsDescription: "Products, research, films and experiments. Open a title for notes, demos and code.",
    viewAllProjects: "Browse all projects",
    closeProjectArchive: "Close project index",
    aboutPathsLabel: "About and archive entries",
    aboutEyebrow: "A note from the studio",
    aboutTitle: "Technical work, with attention to how it feels to be inside.",
    aboutBody: "I work where interaction, systems and human attention meet. The work can be technical, but it starts with noticing what people need to feel understood.",
    journalEyebrow: "UNFOLD A THOUGHT",
    journalTitle: "Journal",
    journalDescription: "Ideas rarely arrive fully formed. A place for notes and questions still finding their shape.",
    journalFeatured: "Featured paper",
    journalIndex: "Entry index",
    journalPublishedCount: "Published",
    journalTopics: "Entry topics",
    journalDevelopmentLabel: "Development sample · Not published",
    journalAwaiting: "A PLACE FOR NOTES TO COME",
    journalEmptyTitle: "The first page is still open.",
    journalEmptyBody: "No public entries yet. This sheet is here to be handled while the writing takes shape.",
    journalNoEntries: "No published entries yet. The first note will appear here when it is ready to share.",
    journalPaperHint: "Hold and move to gather a crease; release to let the paper settle.",
    journalBallHint: "Drag a paper lightly to feel its spring; click to unfold.",
    journalPaperAlt: "A blank, cold-white paper sheet",
    journalPaperInstructions: "Hold and drag to crumple. Release to unfold and keep a faint crease. Press Space or Enter, then use arrow keys; Escape resets.",
    journalPaperLoading: "Preparing the paper surface.",
    journalPaperError: "Interactive paper is unavailable. A static paper view is shown.",
    journalPaperFlat: "resting",
    journalPaperHolding: "in hand",
    journalPaperCreased: "creased",
    journalPaperCrumpled: "gathered",
    journalSourceLabel: "WeChat original",
    journalEssayLabel: "Essay",
    journalPaperSelected: "Selected",
    journalPaperOpen: "Unfold",
    journalPaperBack: "Back to papers",
    journalArticlePending: "There’s no local edition of this piece yet.",
    journalOpenOriginal: "Open original on WeChat",
    journalArticleLoading: "Opening the page…",
    journalArticleLoadError: "This article could not be opened. Please return to the index and try again.",
    journalRead: "Read entry",
    journalBack: "Back to Journal",
    journalCollectLink: "See the Collect world",
    openLine: "Open line",
    exploreRoom: "Explore Room ↗",
    projectTags: "tags",
    conceptualCaption: "Conceptual artwork · not a project screenshot or result.",
    noPublicCover: "No public cover yet",
    overview: "← Overview",
    overviewAll: "Overview · 4 themes",
    overviewAria: "Return to the four-theme overview",
    themeNavigation: "Four Hearts theme navigation",
    themeGroup: "Four Hearts themes",
    selectTheme: "Select ",
    fourThemeIndex: "THE LIVING INDEX",
    questionPageTitle: "Research",
    portfolioMapAria: "Four-theme visual index",
    privateIndex: "PRIVATE INDEX",
    seeProject: "View project: ",
    focusTheme: "Focus ",
    noThemeCover: "no public cover",
    exploreProject: "Explore project ↗",
    enterWorld: "Enter this world ↗",
    worldNavigation: "Switch between the four worlds",
    viewAllTheme: "View all ",
    selectLeafHint: "Select a leaf to enter its world.",
    overviewTitle: "Four hearts. Four ways of seeing.",
    overviewDescription: "A selection of real projects, questions, experiments and things worth collecting.",
    currentTheme: "Current theme: ",
    focusAnnouncement: " is open. Select the same leaf again to return to the overview.",
    overviewAnnouncement: "Four-theme overview is open.",
    enterRoom: "Enter Room",
    returnToIndex: "Return to Index",
    loadingRoom: "Loading Room",
    roomLoadError: "Room resources could not load.",
    retry: "Retry",
    loaderForming: "FORMING",
    loaderReady: "READY",
    loaderProgress: "Loading progress",
    lampBrightness: "Desk lamp brightness",
    turnLampOn: "Turn desk lamp on",
    turnLampOff: "Turn desk lamp off",
    tactileOn: "Enable tactile lamp feedback",
    tactileOff: "Disable tactile lamp feedback",
    closePanel: "Return to room",
    musicTitle: "Music",
    musicBody: "A little sound for the room.",
    play: "▶  Play",
    pause: "⏸  Pause",
    volume: "Volume",
    audioMissing: "No audio is available right now.",
    openPlaylist: "Open the full playlist on NetEase Cloud Music →",
    playlistMissing: "NetEase Cloud Music playlist link not set.",
    musicRights: "Public playback of copyrighted music requires permission. Your own recordings or licensed tracks are safest.",
    githubRateLimit: "GitHub rate limit reached. Please try again later.",
    githubLoading: "Loading GitHub…",
    githubOpen: "Open GitHub profile",
    emailContact: "Email Olivia",
    linkedinMissing: "LinkedIn link not set — the profile can only be opened as a static link.",
    githubRepos: "repositories",
    githubFollowers: "followers",
    githubTitle: "Code and the web",
    githubKicker: "Web · GitHub",
    musicKicker: "Music",
    cinemaKicker: "Cinema",
    phoneKicker: "Contact",
    portfolioKicker: "Portfolio",
    resumeEyebrow: "A quick read",
    resumeTitle: "Design practice, research and making",
    experienceLabel: "Internship",
    educationLabel: "Education",
    selectedWorkLabel: "Selected work",
    backToTop: "Back to top ↑",
    experienceTitle: "BioAZ / AI product + agent workflows",
    experienceBody: "I brought quotes, reports and reviews into one project so the next person could pick up the thread.",
    educationTitle: "Tongji University · AI & Data Design",
    educationBody: "Graduate research in AI & Data Design. Background in Industrial Design, with a minor in Chinese Language and Literature.",
    selectedWorkTitle: "A small index of my work",
    selectedWorkBody: "A few starting points across product, interaction and research. The full archive is just below.",
    openExperience: "View experience",
    openEducation: "Open research notes",
    browseSelectedWork: "Browse selected work",
    quickReadBack: "Back to quick read",
    shuffleCards: "Shuffle the cards",
    cinemaBody: "Nine films by three directors I keep coming back to.",
    cinemaTitle: "Film shelf",
    posterFallback: "Typeset placeholders are shown until the poster assets are added.",
    phoneLinksMissing: "Link not set",
    phoneCardReveal: "Show QR code",
    phoneCardHide: "Return to app",
    phoneQrAlt: "QR code for",
    phoneSources: "Scan a code with another device to find these accounts.",
    phoneTitle: "Find me",
    phoneBody: "Turn a card to reveal its QR code.",
    portfolioTitle: "Portfolio · 2022—2026",
    portfolioLoadError: "Could not load the portfolio:",
    portfolioLoading: "Loading portfolio…",
    previousPage: "Previous page",
    nextPage: "Next page",
    jumpToPage: "Go to page ",
    jumpPageSuffix: "",
    themeType: { project: "Project", research: "Research", experiment: "Experiment", object: "Object" },
    themeStatus: { published: "Published", prototype: "Prototype", draft: "Draft", private: "Private" },
  },
  zh: {
    language: "语言",
    switchToEnglish: "Switch language to English",
    switchToChinese: "切换语言为中文",
    navigation: "主导航",
    openNavigation: "展开导航",
    closeNavigation: "收起导航",
    navWorlds: "四个世界",
    navWork: "作品",
    navJournal: "手记",
    navAbout: "关于",
    contact: "联系",
    archiveAria: "王心蕊 / Four Hearts 个人档案",
    heroEyebrow: "设计工程 / AI 产品 / 创意技术",
    heroTitle: "Olivia Wong.",
    heroLead: "我在技术与人的交界处设计体验。",
    socialLinkLead: "关于设计、合作，或者只是想打个招呼，都欢迎联系我。",
    socialLinksLabel: "社交平台与联系方式",
    linkedinContact: "打开 LinkedIn 主页",
    officialAccountContact: "打开微信公众号",
    wechatContact: "打开微信联系入口",
    xiaohongshuContact: "打开小红书主页",
    phoneContact: "致电 Olivia",
    contactLinkPending: "尚未设置入口",
    seeSelected: "查看精选作品 ↓",
    startConversation: "开始交流 ↗",
    backToArchive: "← 返回档案",
    backToWorld: "返回所在世界",
    backToIndex: "← 返回主题索引",
    noPublishedEntries: "这个主题暂时没有公开内容。",
    practiceEyebrow: "实践的一组切面",
    selectedWorks: "精选作品",
    selectedWorksDescription: "从产品、研究与交互开始了解我的实践。",
    allProjectsEyebrow: "项目全貌",
    allProjects: "全部项目",
    allProjectsDescription: "产品、研究、影像和交互实验。点开标题，读简介、试原型或看源码。",
    viewAllProjects: "浏览全部项目",
    closeProjectArchive: "收起项目索引",
    aboutPathsLabel: "关于与档案入口",
    aboutEyebrow: "来自工作室的一段话",
    aboutTitle: "关注技术，也关注身处其中的感受。",
    aboutBody: "我在交互、系统与人的注意力交汇处工作。工作可以很技术，但起点是留意人们需要怎样的理解与回应。",
    journalEyebrow: "展开一个想法",
    journalTitle: "Journal 手记",
    journalDescription: "想法很少一开始就完整、清晰、平整。这里留给仍在成形的笔记与问题。",
    journalFeatured: "一张被拿起的纸",
    journalIndex: "文章索引",
    journalPublishedCount: "已发布",
    journalTopics: "文章主题",
    journalDevelopmentLabel: "开发排版样例 · 尚未发布",
    journalAwaiting: "留给之后的笔记",
    journalEmptyTitle: "第一页还留着空白。",
    journalEmptyBody: "目前还没有公开文章。写作慢慢成形时，这张纸可以先被拿起、揉皱，再舒展开来。",
    journalNoEntries: "还没有正式发布的文章。准备好分享的第一篇笔记会出现在这里。",
    journalPaperHint: "按住并移动，揉出折痕；松手后纸张舒展并留下淡淡痕迹。",
    journalBallHint: "轻轻拖动，感受纸团的回弹；点击后展开。",
    journalPaperAlt: "一张冷白色的空白纸",
    journalPaperInstructions: "按住并拖动纸张以揉皱；松开后纸张会舒展并留下淡淡折痕。按住空格或回车，再用方向键移动；按 Escape 重置。",
    journalPaperLoading: "正在准备纸张材质。",
    journalPaperError: "纸张交互暂不可用，当前显示静态纸张。",
    journalPaperFlat: "平放",
    journalPaperHolding: "手中",
    journalPaperCreased: "留有折痕",
    journalPaperCrumpled: "揉皱",
    journalSourceLabel: "微信原文",
    journalEssayLabel: "手记",
    journalPaperSelected: "已选中",
    journalPaperOpen: "展开",
    journalPaperBack: "返回纸团",
    journalArticlePending: "这篇还没有站内版。",
    journalOpenOriginal: "在微信打开原文",
    journalArticleLoading: "正在展开文章…",
    journalArticleLoadError: "文章暂时无法打开，请返回索引后重试。",
    journalRead: "阅读文章",
    journalBack: "返回手记",
    journalCollectLink: "去看看 Collect 世界",
    openLine: "保持联系",
    exploreRoom: "探索 Room ↗",
    projectTags: "标签",
    conceptualCaption: "概念视觉 · 非项目截图或实际成果。",
    noPublicCover: "暂无公开封面",
    overview: "← 返回概览",
    overviewAll: "概览 · 4 个主题",
    overviewAria: "返回四个主题概览",
    themeNavigation: "Four Hearts 主题导航",
    themeGroup: "Four Hearts 主题",
    selectTheme: "选择 ",
    fourThemeIndex: "四叶生活索引",
    questionPageTitle: "研究",
    portfolioMapAria: "四个主题的作品视觉索引",
    privateIndex: "私人索引",
    seeProject: "查看项目：",
    focusTheme: "聚焦 ",
    noThemeCover: "暂无公开封面",
    exploreProject: "查看项目 ↗",
    enterWorld: "进入这个世界 ↗",
    worldNavigation: "切换四个世界",
    viewAllTheme: "查看全部 ",
    selectLeafHint: "选择一片叶片，进入它的世界。",
    overviewTitle: "四颗心，四个世界。",
    overviewDescription: "一些真实项目、问题、实验，以及值得留下的事物。",
    currentTheme: "当前主题：",
    focusAnnouncement: " 已展开。再次选择该叶片可返回概览。",
    overviewAnnouncement: "四主题概览已打开。",
    enterRoom: "进入 Room",
    returnToIndex: "返回首页",
    loadingRoom: "正在载入 Room",
    roomLoadError: "Room 场景资源载入失败。",
    retry: "重试",
    loaderForming: "正在成形",
    loaderReady: "已就绪",
    loaderProgress: "载入进度",
    lampBrightness: "台灯亮度",
    turnLampOn: "打开台灯",
    turnLampOff: "关闭台灯",
    tactileOn: "开启台灯机械反馈",
    tactileOff: "关闭台灯机械反馈",
    closePanel: "返回房间",
    musicTitle: "音乐",
    musicBody: "为这间房间留一段声音。",
    play: "▶  播放",
    pause: "⏸  暂停",
    volume: "音量",
    audioMissing: "暂时没有可播放的音频。",
    openPlaylist: "在网易云音乐打开完整歌单 →",
    playlistMissing: "尚未设置网易云音乐歌单链接。",
    musicRights: "公开播放受版权保护的音乐需要授权。使用自己的录音或已获授权的曲目更稳妥。",
    githubRateLimit: "GitHub 接口调用频率超限，请稍后再试。",
    githubLoading: "正在读取 GitHub…",
    githubOpen: "打开 GitHub 主页",
    emailContact: "给 Olivia 发邮件",
    linkedinMissing: "尚未设置 LinkedIn 链接；目前只能作为静态链接打开。",
    githubRepos: "个仓库",
    githubFollowers: "位关注者",
    githubTitle: "代码与网页",
    githubKicker: "网页 · GitHub",
    musicKicker: "音乐",
    cinemaKicker: "电影",
    phoneKicker: "联系",
    portfolioKicker: "作品集",
    resumeEyebrow: "快速了解",
    resumeTitle: "设计实践、研究与制作",
    experienceLabel: "实习经历",
    educationLabel: "教育经历",
    selectedWorkLabel: "精选作品",
    backToTop: "回到顶部 ↑",
    experienceTitle: "BioAZ / AI 产品与 Agent 工作流",
    experienceBody: "我把原先分开的报价、报告和审核放回同一个项目里，方便下一个人接手。",
    educationTitle: "同济大学 · 人工智能与数据设计",
    educationBody: "同济大学设计创意学院研究生。本科主修工业设计，辅修汉语言文学。",
    selectedWorkTitle: "一份轻量作品索引",
    selectedWorkBody: "从产品、交互与研究切入，完整作品档案就在下方。",
    openExperience: "查看实习经历",
    openEducation: "展开研究资料",
    browseSelectedWork: "浏览精选作品",
    quickReadBack: "返回快速了解",
    shuffleCards: "拨动作品卡片",
    cinemaBody: "我常重看这三位导演的电影。挑了九部，贴在这里。",
    cinemaTitle: "片单",
    posterFallback: "目前显示的是排版占位图，添加海报素材后会替换。",
    phoneLinksMissing: "链接待补",
    phoneCardReveal: "查看二维码",
    phoneCardHide: "返回图标",
    phoneQrAlt: "用于联系的二维码",
    phoneSources: "使用另一台设备扫码，找到这些账号。",
    phoneTitle: "找到我",
    phoneBody: "翻开卡片，扫描二维码找到我。",
    portfolioTitle: "作品集 · 2022—2026",
    portfolioLoadError: "作品集载入失败：",
    portfolioLoading: "正在载入作品集…",
    previousPage: "上一页",
    nextPage: "下一页",
    jumpToPage: "跳到第 ",
    jumpPageSuffix: " 页",
    themeType: { project: "项目", research: "研究", experiment: "实验", object: "物件" },
    themeStatus: { published: "已发布", prototype: "原型", draft: "草稿", private: "私密" },
  },
};

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  copy: Copy;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = "four-hearts-language";

function readLanguage(): Language {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "zh" ? "zh" : "en";
  } catch {
    return "en";
  }
}

export function LanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguageState] = useState<Language>(readLanguage);
  const setLanguage = useCallback((next: Language) => setLanguageState(next), []);

  useEffect(() => {
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // The switch still works for this session when storage is unavailable.
    }
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage, copy: translations[language] }), [language, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}

const chineseThemeText: Record<ThemeId, { label: string; descriptor: string; shortLabel: string; description: string; verb: string; texture: readonly string[] }> = {
  build: { label: "构建", descriptor: "AI 产品", shortLabel: "我构建的", description: "把 AI 产品、界面与系统做成能在现实中派上用场的工具。", verb: "让系统变得清晰", texture: ["系统", "交付", "关照", "迭代", "界面"] },
  question: { label: "追问", descriptor: "研究 / HCI", shortLabel: "我追问的", description: "为尚不明朗的事物寻找证据、开展研究，并形成视觉论证。", verb: "和问题多待一会儿", texture: ["为什么", "证据", "图谱", "观察", "方法"] },
  play: { label: "玩耍", descriptor: "创意技术", shortLabel: "我试验的", description: "有生命力的创意技术、原型与小型实验。", verb: "跟随好奇心", texture: ["尝试", "倾听", "循环", "制作", "再来"] },
  keep: { label: "珍藏", descriptor: "电影 / 物件", shortLabel: "我珍藏的", description: "为值得再度翻阅的参考、物件与记忆留一方安静的架子。", verb: "留下重要的事物", texture: ["阅读", "观看", "聆听", "收藏", "记住"] },
};

export function themeText(theme: ThemeId, language: Language) {
  const definition = themeConfig[theme];
  return language === "zh" ? { ...definition, ...chineseThemeText[theme] } : definition;
}

interface ProjectText {
  title: string;
  summary: string;
  worldSummary?: string;
  tags: readonly string[];
}

const projectTextById: Record<string, Record<Language, ProjectText>> = {
  "bioaz-agent-workbench": {
    en: { title: "BioAZ Agent Workbench", summary: "An AI workbench prototype for reviewing DMPK quotes and oncology reports in one place.", tags: ["AI products", "Agent workflow", "Prototype"] },
    zh: { title: "BioAZ Agent Workbench", summary: "为 DMPK 报价和肿瘤报告做的 Agent 工作流原型，方便逐项核对。", tags: ["AI 产品", "Agent 工作流", "原型"] },
  },
  healther: {
    en: { title: "Healther", summary: "A local-first health tool for reminders, records, report organization and trusted health information.", tags: ["Health", "Local-first", "Product system"] },
    zh: { title: "Healther", summary: "本地优先的长期健康管理工具：提醒、记录、报告整理与可信科普。", tags: ["健康", "本地优先", "产品系统"] },
  },
  "meow-gallery": {
    en: { title: "meow gallery", summary: "A little desktop companion that brings a cat into the screen through playful interaction and sound.", tags: ["Desktop pet", "Cat", "Creative technology"] },
    zh: { title: "meow gallery", summary: "一个像桌宠一样待在屏幕里的小项目，用互动和猫叫陪你停一会儿。", tags: ["桌面宠物", "猫", "创意技术"] },
  },
  "knock-knock": {
    en: { title: "KNOCK KNOCK", summary: "An interaction prototype for a companion robot that builds connection through light, sound and waiting.", tags: ["Interaction", "Light", "Companion robot"] },
    zh: { title: "KNOCK KNOCK", summary: "一个通过光、声音和等待建立关系的陪伴机器人交互原型。", tags: ["交互", "光", "陪伴机器人"] },
  },
  "zhang-zao": {
    en: { title: "Zhang Zao / Two Sides of a Mirror", summary: "A multidimensional text and data visualization study on bringing classical imagery into contemporary experience.", worldSummary: "Data visualization traces classical imagery into contemporary experience.", tags: ["Data visualization", "Research", "Culture"] },
    zh: { title: "张枣 / 镜子的两面", summary: "以数据可视化探索古典意象如何进入现代经验。", worldSummary: "用数据可视化追踪古典意象如何进入现代经验。", tags: ["数据可视化", "研究", "文化"] },
  },
  qiaopi: {
    en: { title: "Letters on the Tide", summary: "Three posters trace a letter and a remittance from Southeast Asia to a family in Chaoshan.", worldSummary: "The journey home in three posters, from Southeast Asia to Chaoshan.", tags: ["Data story", "Archive", "Geography"] },
    zh: { title: "潮来有信", summary: "三幅图，追一封侨批从南洋到潮汕家中的路。", worldSummary: "离乡的人、经手的批局、等信的家人。", tags: ["数据叙事", "档案", "地理"] },
  },
  peekaboo: {
    en: { title: "Peekaboo", summary: "A video interpretation of Yuan Zheshen’s novel 《寂寞的游戏》, translating its literary world into moving images.", tags: ["Film", "Literary adaptation", "Moving image"] },
    zh: { title: "Peekaboo", summary: "将袁哲生小说《寂寞的游戏》转译为一部影像作品。", tags: ["影像", "文学转译", "视频"] },
  },
  "zhenru-temple": {
    en: { title: "Zhenru Temple", summary: "The peak inside Zhenru Temple sits out of line with the ridge outside. To model the hall, I went back to restoration drawings and the words carpenters left on the timber.", tags: ["Architectural history", "Archival research", "3D modeling"] },
    zh: { title: "真如寺", summary: "真如寺大殿里，抬头看见的顶心和殿外的屋脊错开了。带着这个疑问，我从三维模型回到修缮图纸和工匠留在木头上的字。", tags: ["建筑史", "档案研究", "3D 建模"] },
  },
  "so-shaped": {
    en: { title: "Sown & Shaped", summary: "A concept shop that traces everyday objects back to plant materials from Pingdu.", tags: ["Independent store", "Brand", "E-commerce"] },
    zh: { title: "So Shaped", summary: "一间用植物材料做日用品的概念商店，从平渡的原料讲到手边的器物。", tags: ["独立站", "品牌", "线上商店"] },
  },
  "gama-qgis": {
    en: { title: "Gamma QGIS", summary: "A University Road study combining Grasshopper and street agents to explore the street environment and urban life.", tags: ["University Road", "Grasshopper", "Street agents"] },
    zh: { title: "伽马 QGIS", summary: "以大学路为场域，结合 Grasshopper 与街道智能体，研究街道环境和城市生活。", tags: ["大学路", "Grasshopper", "街道智能体"] },
  },
  glassaha: {
    en: { title: "glassaha", summary: "A set of front-end experiments with frosted glass, transparency, blur and interaction.", tags: ["Frontend", "Frosted glass", "Visual experiment"] },
    zh: { title: "glassaha", summary: "围绕雾面玻璃视觉展开的一组前端实验，研究透明、模糊与层次如何回应交互。", tags: ["前端实验", "雾面玻璃", "视觉设计"] },
  },
  "psychologist-cafe": {
    en: { title: "Philosopher’s Café", summary: "Photograph your meal for one. As you talk with an AI philosopher, the illustration on the table fills with colour.", tags: ["AI", "Conversation", "Dining"] },
    zh: { title: "在场 · 哲学家咖啡馆", summary: "拍一张独自吃的饭。和一位 AI 哲学家聊几句，桌上的插画也跟着慢慢上色。", tags: ["AI", "对话", "独食"] },
  },
  "a-box-of-days": {
    en: { title: "A Box of Days", summary: "Unwrap a chocolate on a hand-drawn calendar and leave a few words about your day inside.", tags: ["Calendar", "Drawing", "PWA"] },
    zh: { title: "一盒日子", summary: "拆开一颗手绘巧克力，把今天的心情写进糖纸里。", tags: ["日历", "手绘", "PWA"] },
  },
  "memo-garden": {
    en: { title: "MEMO Garden", summary: "A walk through the sounds people leave behind. Catch an echo on the street, then record one for the next person.", tags: ["Sound", "Mini program", "Hardware"] },
    zh: { title: "MEMO Garden · 声景漫游", summary: "在街上捡起一段别人留下的声音，也可以录一句话，留给下一个经过这里的人。", tags: ["声音", "小程序", "硬件"] },
  },
  "activity-atlas": {
    en: { title: "Activity Atlas", summary: "A user research exercise at Tongji. Trace a possible service need back to a simulated event. The data is synthetic and the need is still a hypothesis.", tags: ["User research", "Simulation"] },
    zh: { title: "行为显微镜", summary: "同济用户研究课上的一次练习。从一条疑似需求倒推触发它的活动。事件由规则模拟生成，需求还得向真实的人求证。", tags: ["用户研究", "活动模拟"] },
  },
  "olivia-skills": {
    en: { title: "Olivia Skills", summary: "A set of reusable instructions for making slides. One draws in loose red lines, another lays out a research graphic.", tags: ["Creative tools", "Editorial design"] },
    zh: { title: "Olivia Skills", summary: "把做幻灯片时反复用到的办法写成工具。一套留给橘红色的鼠绘涂鸦，一套用来排研究图表。", tags: ["创作工具", "编辑设计"] },
  },
  "film-shelf": {
    en: { title: "Film shelf", summary: "A small shelf for returning to the films of Lynch, Edward Yang and Hou Hsiao-hsien.", tags: ["Cinema", "Film notes", "Room object"] },
    zh: { title: "Film shelf / 片单", summary: "一方小小的架子，留给林奇、杨德昌与侯孝贤的电影。", tags: ["电影", "观影笔记", "房间物件"] },
  },
};

const linkLabels: Record<string, Record<Language, string>> = {
  "报价源码": { en: "Quote code", zh: "报价源码" },
  "报告原型": { en: "Report demo", zh: "报告原型" },
  "邀请函": { en: "Invitation", zh: "邀请函" },
  "打开原型": { en: "Open prototype", zh: "打开原型" },
  "打开作品": { en: "View project", zh: "打开作品" },
  "打开研究": { en: "View research", zh: "打开研究" },
};

export function projectText(entry: ArchiveEntry, language: Language) {
  const localized = projectTextById[entry.id]?.[language];
  return {
    title: localized?.title ?? entry.title,
    summary: localized?.summary ?? entry.summary,
    worldSummary: localized?.worldSummary,
    tags: localized?.tags ?? entry.tags,
    type: translations[language].themeType[entry.type],
    status: translations[language].themeStatus[entry.status],
    links: entry.links.map((link) => linkLabels[link.label]?.[language] ?? link.label),
  };
}

const englishSections: Partial<Record<HotspotId, Section>> = {
  laptop: { kicker: "Web · GitHub", title: "Code and the web", body: "GitHub data is fetched live, so each visit shows the current state. LinkedIn is a static link; its public API was discontinued in 2015." },
  phone: { kicker: "App", title: "Things I write", body: "Open each platform from its own icon. These services do not offer public APIs, so the links open the original sites instead of embedding them." },
  portfolio: { kicker: "Portfolio", title: "Complete portfolio", body: "Twenty pages across four projects. Browse it here or download the PDF." },
  shelf: { kicker: "Reading", title: "Books and notes", body: "A reading list grouped by subject. Pick a thread to follow." },
  camera: { kicker: "Photography", title: "Photography", body: "The photographs will open as a browsable album. The pages are empty slots until you add your images." },
  board: { kicker: "About", title: "About", body: "The corkboard is left for your personal notes. We can edit and arrange it together after you share the content." },
  marshall: { kicker: "Music", title: "Now playing", body: "Tap the speaker to start playback. Configure the playlist link and audio file in the project data and public audio folder." },
  posters: { kicker: "Cinema", title: "Film shelf", body: "Lynch, Edward Yang and Hou Hsiao-hsien. The wall currently uses typeset placeholders until real poster assets are added." },
  domi: { kicker: "Domi", title: "Domi", body: "The family cat. She breathes, blinks, looks around and swishes her tail when tapped. Add a recording to public/audio/domi-meow.mp3 to hear her meow." },
  sketchbook: { kicker: "Sketchbook", title: "Sketchbook", body: "The blank pages establish the page-turning interaction. Your scans can replace them when you share the images." },
  materials: { kicker: "Materials", title: "Material samples", body: "Aluminium, oak, injection-moulded plastic, wool, frosted glass and glazed ceramic. Their differences come from metalness, roughness, clearcoat and transmission under the same lighting." },
  whiteboard: { kicker: "Research", title: "Research projects", body: "I pinned my research projects here so you can follow a question from one to the next." },
};

const englishHotspots: Record<HotspotId, { label: string; blurb: string }> = {
  laptop: { label: "Macintosh", blurb: "Projects and systems" },
  phone: { label: "Apps", blurb: "Mobile products and prototypes" },
  portfolio: { label: "Portfolio", blurb: "Portfolio PDF" },
  shelf: { label: "Reading", blurb: "Books and reading notes" },
  camera: { label: "Photography", blurb: "Photographs" },
  board: { label: "About", blurb: "About and current practice" },
  marshall: { label: "Music", blurb: "Now playing" },
  posters: { label: "Cinema", blurb: "Films and poster wall" },
  domi: { label: "Domi", blurb: "The family cat" },
  sketchbook: { label: "Sketchbook", blurb: "Sketches and studies" },
  materials: { label: "Materials", blurb: "Prototypes and experiments" },
  whiteboard: { label: "Research", blurb: "Questions, evidence and maps" },
  window: { label: "Window", blurb: "glassaha · Wipe the mist from the glass" },
  lamp: { label: "Light", blurb: "Desk lamp brightness" },
};

export function sectionText(id: HotspotId, language: Language) {
  const base = content[id];
  if (language === "en") return { ...base, ...englishSections[id] };
  return base;
}

export function hotspotText(id: HotspotId, language: Language, fallback: { label: string; blurb: string }) {
  return language === "en" ? englishHotspots[id] : fallback;
}

export function collectionText(collection: Collection, language: Language) {
  const labels: Record<Collection, Record<Language, string>> = {
    work: { en: "Work", zh: "作品" },
    research: { en: "Research", zh: "研究" },
    make: { en: "Make", zh: "创作" },
    journal: { en: "Journal", zh: "手记" },
  };
  return labels[collection][language];
}

const englishPhoneApps: Record<string, string> = {
  wechat: "WeChat",
  xiaohongshu: "Xiaohongshu",
  netease: "NetEase Cloud Music",
};

export function phoneAppText(id: string, fallback: string, language: Language) {
  return language === "en" ? englishPhoneApps[id] ?? fallback : fallback;
}
