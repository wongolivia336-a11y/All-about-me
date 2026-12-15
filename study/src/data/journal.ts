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
      zh: "AI 把一篇论文讲得头头是道。我听得直点头。合上电脑，有多少是我自己能讲明白的？",
      en: "AI walked me through a paper and I nodded along. How much of it could I explain with the laptop shut?",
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
      zh: "在曼彻斯特那座免费图书馆里，书是要花钱买的。只是付钱的人，和借书的人，未必是同一个。",
      en: "At Manchester’s free library, someone still had to buy the books. It just didn’t have to be the reader.",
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
      zh: "起初，我只想弄明白，手里明明是同一个项目，从报价到写报告，怎么就得换个工作区。",
      en: "It began with one annoyance at my internship. Why did I have to switch workspaces halfway through the same project?",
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
      zh: "天亮了。年轻诗人想喊一声，才想起自己还不知道老守林员的姓名。",
      en: "He wakes wanting to call out. He never asked the old keeper’s name.",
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
      zh: "在梦中的城市里，我正值青春，而到达伊西多拉城时，已然年老。",
      en: "In my dreams I was young. By the time I reached Isidora, I was old.",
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
      zh: "邻座的男人递给你纸巾。你把它捻开，一共薄薄的四层。",
      en: "The man next to you offers a tissue. You tease it apart, four thin layers in all.",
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
      zh: "还是那对夫妻。方才我明明是妻子，怎么一转眼，又成了他们家的远房亲戚？",
      en: "I was the wife in this house. A moment later I was a distant relative, looking in.",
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
    zh: "散场以后，留在脑子里的还有一个俄语词，toska。",
    en: "I came away from the film with a Russian word on my mind. Toska.",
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
