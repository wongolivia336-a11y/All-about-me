export type EducationFolderId = "tongji" | "gamma" | "zhenru";

type Localized = { readonly zh: string; readonly en: string };

export type EducationFile = {
  readonly id: string;
  readonly title: Localized;
  readonly meta: Localized;
  readonly cardMeta: Localized;
  readonly description: Localized;
  readonly image?: string;
};

export type EducationFolder = {
  readonly id: EducationFolderId;
  readonly title: Localized;
  readonly subtitle: Localized;
  readonly files: readonly EducationFile[];
};

// These records are the education details already present on the Index and Quick Read pages.
export const educationFolders: readonly EducationFolder[] = [
  {
    id: "tongji",
    title: { zh: "同济大学", en: "Tongji University" },
    subtitle: { zh: "人工智能与数据设计", en: "AI & Data Design" },
    files: [
      {
        id: "ai-data-design",
        title: { zh: "人工智能与数据设计", en: "AI & Data Design" },
        meta: { zh: "同济大学 · 设计创意学院研究生", en: "Graduate study · Tongji College of Design and Innovation" },
        cardMeta: { zh: "研究生", en: "Graduate study" },
        description: { zh: "本科主修工业设计，辅修汉语言文学。研究生阶段转向 AI 与数据设计。", en: "Undergraduate study in Industrial Design, with a minor in Chinese Language and Literature; graduate work in AI and Data Design." },
        image: "/visuals/quick-read/education/ai-data-design.png",
      },
      {
        id: "industrial-design",
        title: { zh: "工业设计", en: "Industrial Design" },
        meta: { zh: "本科主修", en: "Undergraduate major" },
        cardMeta: { zh: "本科主修", en: "Major" },
        description: { zh: "本科主修工业设计，辅修汉语言文学。", en: "Undergraduate major in Industrial Design, with a minor in Chinese Language and Literature." },
      },
      {
        id: "chinese-literature",
        title: { zh: "汉语言文学", en: "Chinese Language & Literature" },
        meta: { zh: "本科辅修", en: "Undergraduate minor" },
        cardMeta: { zh: "本科辅修", en: "Minor" },
        description: { zh: "本科主修工业设计，辅修汉语言文学。", en: "Undergraduate minor in Chinese Language and Literature, alongside Industrial Design." },
      },
    ],
  },
  {
    id: "gamma",
    title: { zh: "Gamma QGIS", en: "Gamma QGIS" },
    subtitle: { zh: "大学路 · 街道智能体", en: "University Road · street agents" },
    files: [
      {
        id: "university-road",
        title: { zh: "大学路", en: "University Road" },
        meta: { zh: "街道空间探索 · Grasshopper", en: "Street-space exploration · Grasshopper" },
        cardMeta: { zh: "街道空间探索", en: "Street study" },
        description: { zh: "围绕大学路展开街道空间与智能体的概念探索。", en: "A concept exploration of street space and urban agents around University Road." },
        image: "/visuals/quick-read/education/university-road-agents.png",
      },
      {
        id: "street-agents",
        title: { zh: "街道智能体", en: "Street agents" },
        meta: { zh: "概念探索 · 空间研究", en: "Concept exploration · spatial research" },
        cardMeta: { zh: "概念探索", en: "Concept study" },
        description: { zh: "围绕大学路展开街道空间与智能体的概念探索。", en: "A concept exploration of street space and urban agents around University Road." },
        image: "/visuals/quick-read/education/university-road-agents.png",
      },
    ],
  },
  {
    id: "zhenru",
    title: { zh: "真如寺", en: "Zhenru Temple" },
    subtitle: { zh: "错位的中心 · 建筑研究", en: "Displaced Centers" },
    files: [
      {
        id: "zhenru-lecture",
        title: { zh: "错位的中心", en: "Displaced Centers" },
        meta: { zh: "定性历史研究 · 讲稿", en: "Historical study · Chinese" },
        cardMeta: { zh: "研究讲稿", en: "Lecture" },
        description: {
          zh: "站在佛像前，抬头看见的顶心和殿外的屋脊，怎么没对上？为了把大殿做成三维模型，我翻回修缮时留下的剖面图，读到了一座藏在屋里的屋顶。",
          en: "Standing before the Buddha, I looked up. Why was the peak above me out of line with the ridge outside? Building a model led me back to the restoration drawings and a roof inside a roof.",
        },
      },
      {
        id: "zhenru-frame",
        title: { zh: "站在柱子之间", en: "Between columns" },
        meta: { zh: "大雄宝殿 · 空间观察", en: "Main hall · spatial study" },
        cardMeta: { zh: "空间观察", en: "Space" },
        description: {
          zh: "从殿外看，最先看见屋顶。走进模型，视线被哪根柱子挡住了？把屋面和梁架一层层抬起来，再回到刚才站的地方。",
          en: "From outside, the roof catches your eye. Step inside the model. Which column blocks your view? Lift the roof and beams away, then return to the same spot.",
        },
        image: "/visuals/quick-read/education/zhenru.svg",
      },
      {
        id: "zhenru-evidence",
        title: { zh: "多出的一层檐", en: "The lower eaves" },
        meta: { zh: "晚清扩建 · 修缮前后", en: "Late Qing expansion · restoration" },
        cardMeta: { zh: "史料辨读", en: "Evidence" },
        description: {
          zh: "1894 至 1897 年间，大殿扩成五开间重檐。1963 至 1964 年大修，修缮者拆去下檐，恢复三开间单檐。旧照留下了那一圈廊檐，为什么要加建它，仍是个问题。",
          en: "The 1894–1897 expansion gave the hall five bays and double eaves. In 1963–1964, the restoration team removed the lower eaves, returning the hall to three bays. Old photographs show the addition. Its purpose remains open.",
        },
      },
    ],
  },
];
