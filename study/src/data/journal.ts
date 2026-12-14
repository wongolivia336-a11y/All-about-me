export type JournalLanguage = "en" | "zh";
export type LocalizedText = Record<JournalLanguage, string>;

export type JournalBlock =
  | { type: "paragraph"; text: LocalizedText }
  | { type: "heading"; level: 2 | 3; text: LocalizedText }
  | { type: "quote"; text: LocalizedText; attribution?: LocalizedText }
  | { type: "image"; src: string; alt: LocalizedText; caption?: LocalizedText }
  | { type: "link"; href: string; label: LocalizedText };

export interface JournalArticle {
  id: string;
  status: "published" | "source";
  title: LocalizedText;
  summary: LocalizedText;
  pullQuote?: LocalizedText;
  date?: string;
  dateLabel?: LocalizedText;
  topics: Record<JournalLanguage, readonly string[]>;
  body?: LocalizedText;
  blocks?: readonly JournalBlock[];
  sourceUrl?: string;
}

const manuscripts: readonly JournalArticle[] = [
  {
    id: "humanism-in-ai",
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

const sourceLinks: readonly JournalArticle[] = [
  {
    id: "wechat-source-01",
    status: "source",
    title: { zh: "微信原文 01", en: "WeChat original 01" },
    summary: { zh: "这篇写在微信上。", en: "I posted this one on WeChat." },
    dateLabel: { zh: "原文链接", en: "Original link" },
    topics: { zh: ["微信原文"], en: ["WeChat original"] },
    blocks: [],
    sourceUrl: "https://mp.weixin.qq.com/s/ZhNckAzsemozYz8TKcrgXg",
  },
  {
    id: "wechat-source-02",
    status: "source",
    title: { zh: "微信原文 02", en: "WeChat original 02" },
    summary: { zh: "这篇写在微信上。", en: "I posted this one on WeChat." },
    dateLabel: { zh: "原文链接", en: "Original link" },
    topics: { zh: ["微信原文"], en: ["WeChat original"] },
    blocks: [],
    sourceUrl: "https://mp.weixin.qq.com/s/IySKH1hwDHSlzQhFQmEJBg",
  },
  {
    id: "wechat-source-03",
    status: "source",
    title: { zh: "微信原文 03", en: "WeChat original 03" },
    summary: { zh: "这篇写在微信上。", en: "I posted this one on WeChat." },
    dateLabel: { zh: "原文链接", en: "Original link" },
    topics: { zh: ["微信原文"], en: ["WeChat original"] },
    blocks: [],
    sourceUrl: "https://mp.weixin.qq.com/s/k-YCpeVycDPpElfLzz815A",
  },
];

export const publishedJournalArticles: readonly JournalArticle[] = [...manuscripts, ...sourceLinks];
export const journalArticles = publishedJournalArticles;

export function getJournalArticle(id: string | undefined): JournalArticle | undefined {
  if (!id) return undefined;
  return journalArticles.find((article) => article.id === id);
}