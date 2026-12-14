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
    subtitle: { zh: "一殿三时 · 建筑研究", en: "One hall, three eras" },
    files: [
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
        title: { zh: "多出的一层檐", en: "A second eave?" },
        meta: { zh: "清代重檐说 · 证据与推演", en: "Qing period · a reconstruction hypothesis" },
        cardMeta: { zh: "史料辨读", en: "Evidence" },
        description: {
          zh: "清代的大殿，曾经有过两层檐吗？沿着时间轴来回拨动，试着把三件事分开读。史料记下了什么，照片能看见什么，还有哪些地方只是模型给出的一种可能。",
          en: "Did the hall once have a second set of eaves? Move along the timeline and compare what the records say, what the photographs show and what the model can only suggest.",
        },
      },
    ],
  },
];
