export type JournalLanguage = "en" | "zh";
export type LocalizedText = Record<JournalLanguage, string>;

export type JournalBlock =
  | { type: "paragraph"; text: LocalizedText }
  | { type: "heading"; level: 2 | 3; text: LocalizedText }
  | { type: "quote"; text: LocalizedText; attribution?: LocalizedText }
  | { type: "image"; src: string; alt: LocalizedText; caption?: LocalizedText }
  | { type: "link"; href: string; label: LocalizedText };

export const journalGenres = {
  essay: { zh: "AI 随笔", en: "AI essays" },
  fiction: { zh: "小说", en: "Fiction" },
  film: { zh: "影评", en: "Film" },
} as const;
export type JournalGenre = keyof typeof journalGenres;

export interface JournalArticle {
  genre: JournalGenre;
  id: string;
  status: "published" | "source";
  title: LocalizedText;
  summary: LocalizedText;
  pullQuote?: LocalizedText;
  date?: string;
  dateLabel?: LocalizedText;
  topics: Record<JournalLanguage, readonly string[]>;
  originalLanguage?: JournalLanguage;
  body?: LocalizedText;
  blocks?: readonly JournalBlock[];
  sourceUrl?: string;
}

const manuscripts: readonly JournalArticle[] = [
  {
    id: "humanism-in-ai",
    genre: "essay",
    sourceUrl: "https://mp.weixin.qq.com/s/ZhNckAzsemozYz8TKcrgXg",
    status: "published",
    title: {
      zh: "AI时代，我们为什么仍然需要以人为本？",
      en: "Why Do We Still Need Human-Centered Design in the Age of AI?",
    },
    summary: {
      zh: "我请 AI 帮忙读论文。第二天，合上笔记试着讲一遍，才发现自己卡在哪儿。",
      en: "AI helped me finish a paper. The next day I closed my notes and tried to explain it.",
    },
    pullQuote: { zh: "我究竟是在学习，还是在持续消费知识？", en: "Am I learning, or am I continuously consuming knowledge?" },
    topics: { zh: ["人工智能", "设计研究", "人本主义"], en: ["AI", "Design research", "Humanism"] },
  },
  {
    id: "intelligence-as-utility",
    genre: "essay",
    status: "published",
    title: {
      zh: "当智力成为水电煤，谁能打开开关？",
      en: "When Intelligence Becomes a Utility, Who Gets to Turn It On?",
    },
    summary: {
      zh: "图书馆把书借给我，也给了我一张能坐下来读书的桌子。用上 AI，还需要些什么？",
      en: "A library lends you a book and gives you a desk to read at. What else do we need to make use of AI?",
    },
    pullQuote: { zh: "智力当然不长在地下。", en: "Intelligence does not grow underground." },
    topics: { zh: ["人工智能", "知识公平", "社会基础设施"], en: ["AI", "Access to knowledge", "Social infrastructure"] },
  },
  {
    id: "ai-product-organization",
    genre: "essay",
    sourceUrl: "https://mp.weixin.qq.com/s/k-YCpeVycDPpElfLzz815A",
    status: "published",
    title: {
      zh: "关于 AI 产品、设计和组织的一些混乱思考",
      en: "Untangling Thoughts on AI Products, Design, and Organizations",
    },
    summary: {
      zh: "报价、写报告、做审核，各有一个工作空间。可手里明明是同一个项目，为什么要来回跑？",
      en: "A workspace for quotes, another for reports, a third for reviews. Why keep switching when it’s all one project?",
    },
    pullQuote: { zh: "一个产品为什么这样组织？", en: "Why is a product organized this way?" },
    topics: { zh: ["AI 产品", "产品结构", "组织"], en: ["AI products", "Product architecture", "Organizations"] },
  },
];

const fictionTopics = { zh: ["短篇小说"], en: ["Fiction", "In Chinese"] };
const fiction: readonly JournalArticle[] = [
  {
    id: "cocoon",
    genre: "fiction",
    status: "published",
    originalLanguage: "zh",
    title: { zh: "作茧", en: "Cocoon" },
    summary: {
      zh: "他守了五十年的岛，今晚交给一个封笔的诗人。",
      en: "After fifty years, he leaves the island to a poet gone silent.",
    },
    topics: fictionTopics,
  },
  {
    id: "blood-sun",
    genre: "fiction",
    status: "published",
    originalLanguage: "zh",
    title: { zh: "血日", en: "Blood Sun" },
    summary: {
      zh: "伊西多拉的广场上没有鸽子，只有冰窖般的沉默。",
      en: "No pigeons in Isidora’s square. Only an icehouse silence.",
    },
    topics: fictionTopics,
  },
  {
    id: "absurdity",
    genre: "fiction",
    status: "published",
    originalLanguage: "zh",
    title: { zh: "荒诞一种", en: "A Kind of Absurdity" },
    summary: {
      zh: "满场都是单人座。邻座的男人递给你一张纸巾。",
      en: "All the seats are singles. The man beside you offers a tissue.",
    },
    topics: fictionTopics,
  },
  {
    id: "a-dream",
    genre: "fiction",
    status: "published",
    originalLanguage: "zh",
    title: { zh: "记一场梦", en: "A Dream" },
    summary: {
      zh: "在这个被书本窒息的房间里，没有睡眠，亦无醒来。",
      en: "In a room smothered in books, there’s no sleeping or waking.",
    },
    topics: fictionTopics,
  },
];

const filmReview: JournalArticle = {
  id: "wechat-source-02",
  genre: "film",
  status: "source",
  title: {
    zh: "子宫、大洋与toska：一部“烂片”的精神分析",
    en: "The Womb, the Ocean and Toska — A Psychoanalysis of a “Bad” Film",
  },
  summary: {
    zh: "一部被叫作“烂片”的电影，为什么散场后还让人惦记？从子宫、大洋和一个俄语词说起。",
    en: "Why does a “bad” film stay with you? A womb, an ocean and a Russian word.",
  },
  pullQuote: { zh: "一部被叫作“烂片”的电影，为什么散场后还让人惦记？", en: "Why does a “bad” film stay with you?" },
  date: "2026-08-21",
  dateLabel: { zh: "2026.08.21", en: "2026.08.21" },
  topics: { zh: ["影评", "微信原文"], en: ["Film", "WeChat · In Chinese"] },
  sourceUrl: "https://mp.weixin.qq.com/s/IySKH1hwDHSlzQhFQmEJBg",
};

export const publishedJournalArticles: readonly JournalArticle[] = [...manuscripts, ...fiction, filmReview];
export const journalArticles = publishedJournalArticles;

// Retain incoming links to the former WeChat-only entries.
const legacyJournalIds: Record<string, string> = {
  "wechat-source-01": "humanism-in-ai",
  "wechat-source-03": "ai-product-organization",
};

export function getJournalArticle(id: string | undefined): JournalArticle | undefined {
  if (!id) return undefined;
  const canonicalId = legacyJournalIds[id] ?? id;
  return journalArticles.find((article) => article.id === canonicalId);
}
