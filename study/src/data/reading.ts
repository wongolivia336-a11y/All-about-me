import { HEART_PETAL } from "./heartPalette";

export type ReadingCategoryId = "design" | "phenomenology" | "psychoanalysis" | "literature";

export interface ReadingBook {
  id: string;
  title: string;
  titleEn: string;
  author: string;
  authorEn: string;
  spineLabel: string;
}

export interface ReadingCategory {
  id: ReadingCategoryId;
  label: string;
  labelEn: string;
  color: string;
  books: readonly ReadingBook[];
}

/** Curated starting points by subject. These are suggestions, not claims about reading progress. */
export const readingCategories: readonly ReadingCategory[] = [
  {
    id: "design",
    label: "设计学",
    labelEn: "Design studies",
    color: HEART_PETAL[2],
    books: [
      { id: "everyday-things", title: "设计心理学", titleEn: "The Design of Everyday Things", author: "唐纳德·诺曼", authorEn: "Donald A. Norman", spineLabel: "设计心理学" },
      { id: "real-world", title: "为真实的世界设计", titleEn: "Design for the Real World", author: "维克多·帕帕奈克", authorEn: "Victor Papanek", spineLabel: "真实的世界" },
      { id: "pattern-language", title: "建筑模式语言", titleEn: "A Pattern Language", author: "亚历山大等", authorEn: "Christopher Alexander et al.", spineLabel: "建筑模式语言" },
      { id: "design-as-art", title: "作为艺术的设计", titleEn: "Design as Art", author: "布鲁诺·穆纳里", authorEn: "Bruno Munari", spineLabel: "作为艺术的设计" },
      { id: "designing-design", title: "设计中的设计", titleEn: "Designing Design", author: "原研哉", authorEn: "Kenya Hara", spineLabel: "设计中的设计" },
      { id: "reflective-practitioner", title: "反思性实践者", titleEn: "The Reflective Practitioner", author: "唐纳德·舍恩", authorEn: "Donald A. Schön", spineLabel: "反思性实践者" },
      { id: "change-by-design", title: "设计改变一切", titleEn: "Change by Design", author: "蒂姆·布朗", authorEn: "Tim Brown", spineLabel: "设计改变一切" },
      { id: "visual-thinking", title: "视觉思维", titleEn: "Visual Thinking", author: "鲁道夫·阿恩海姆", authorEn: "Rudolf Arnheim", spineLabel: "视觉思维" },
      { id: "sciences-artificial", title: "人工科学", titleEn: "The Sciences of the Artificial", author: "赫伯特·西蒙", authorEn: "Herbert A. Simon", spineLabel: "人工科学" },
    ],
  },
  {
    id: "phenomenology",
    label: "现象学",
    labelEn: "Phenomenology",
    color: HEART_PETAL[0],
    books: [
      { id: "phenomenology-perception", title: "知觉现象学", titleEn: "Phenomenology of Perception", author: "莫里斯·梅洛-庞蒂", authorEn: "Maurice Merleau-Ponty", spineLabel: "知觉现象学" },
      { id: "being-time", title: "存在与时间", titleEn: "Being and Time", author: "马丁·海德格尔", authorEn: "Martin Heidegger", spineLabel: "存在与时间" },
      { id: "poetics-space", title: "空间的诗学", titleEn: "The Poetics of Space", author: "加斯东·巴什拉", authorEn: "Gaston Bachelard", spineLabel: "空间的诗学" },
      { id: "ideas-one", title: "纯粹现象学通论", titleEn: "Ideas: General Introduction to Pure Phenomenology", author: "埃德蒙德·胡塞尔", authorEn: "Edmund Husserl", spineLabel: "纯粹现象学" },
      { id: "visible-invisible", title: "可见的与不可见的", titleEn: "The Visible and the Invisible", author: "莫里斯·梅洛-庞蒂", authorEn: "Maurice Merleau-Ponty", spineLabel: "可见与不可见" },
      { id: "crisis-european-sciences", title: "欧洲科学的危机", titleEn: "The Crisis of European Sciences", author: "埃德蒙德·胡塞尔", authorEn: "Edmund Husserl", spineLabel: "欧洲科学的危机" },
      { id: "primacy-perception", title: "知觉的首要地位", titleEn: "The Primacy of Perception", author: "莫里斯·梅洛-庞蒂", authorEn: "Maurice Merleau-Ponty", spineLabel: "知觉的首要地位" },
      { id: "structure-behavior", title: "行为的结构", titleEn: "The Structure of Behavior", author: "莫里斯·梅洛-庞蒂", authorEn: "Maurice Merleau-Ponty", spineLabel: "行为的结构" },
      { id: "phenomenology-spirit", title: "精神现象学", titleEn: "Phenomenology of Spirit", author: "格奥尔格·黑格尔", authorEn: "G. W. F. Hegel", spineLabel: "精神现象学" },
    ],
  },
  {
    id: "psychoanalysis",
    label: "精神分析",
    labelEn: "Psychoanalysis",
    color: HEART_PETAL[1],
    books: [
      { id: "interpretation-dreams", title: "梦的解析", titleEn: "The Interpretation of Dreams", author: "西格蒙德·弗洛伊德", authorEn: "Sigmund Freud", spineLabel: "梦的解析" },
      { id: "psychopathology-everyday", title: "日常生活的精神病理学", titleEn: "The Psychopathology of Everyday Life", author: "西格蒙德·弗洛伊德", authorEn: "Sigmund Freud", spineLabel: "日常生活的精神病理学" },
      { id: "civilization-discontents", title: "文明及其不满", titleEn: "Civilization and Its Discontents", author: "西格蒙德·弗洛伊德", authorEn: "Sigmund Freud", spineLabel: "文明及其不满" },
      { id: "three-essays", title: "性学三论", titleEn: "Three Essays on the Theory of Sexuality", author: "西格蒙德·弗洛伊德", authorEn: "Sigmund Freud", spineLabel: "性学三论" },
      { id: "ego-id", title: "自我与本我", titleEn: "The Ego and the Id", author: "西格蒙德·弗洛伊德", authorEn: "Sigmund Freud", spineLabel: "自我与本我" },
      { id: "four-concepts", title: "精神分析的四个基本概念", titleEn: "The Four Fundamental Concepts of Psychoanalysis", author: "雅克·拉康", authorEn: "Jacques Lacan", spineLabel: "精神分析四概念" },
      { id: "ecrits", title: "文集", titleEn: "Écrits", author: "雅克·拉康", authorEn: "Jacques Lacan", spineLabel: "拉康文集" },
      { id: "playing-reality", title: "游戏与现实", titleEn: "Playing and Reality", author: "唐纳德·温尼科特", authorEn: "D. W. Winnicott", spineLabel: "游戏与现实" },
      { id: "love-guilt-reparation", title: "爱、罪疚与修复", titleEn: "Love, Guilt and Reparation", author: "梅兰妮·克莱因", authorEn: "Melanie Klein", spineLabel: "爱与修复" },
    ],
  },
  {
    id: "literature",
    label: "文学",
    labelEn: "Literature",
    color: HEART_PETAL[3],
    books: [
      { id: "wang-golden-age", title: "黄金时代", titleEn: "The Golden Age", author: "王小波", authorEn: "Wang Xiaobo", spineLabel: "黄金时代" },
      { id: "wang-silent-majority", title: "沉默的大多数", titleEn: "The Silent Majority", author: "王小波", authorEn: "Wang Xiaobo", spineLabel: "沉默的大多数" },
      { id: "borges-ficciones", title: "虚构集", titleEn: "Ficciones", author: "豪尔赫·路易斯·博尔赫斯", authorEn: "Jorge Luis Borges", spineLabel: "虚构集" },
      { id: "borges-aleph", title: "阿莱夫", titleEn: "The Aleph", author: "豪尔赫·路易斯·博尔赫斯", authorEn: "Jorge Luis Borges", spineLabel: "阿莱夫" },
      { id: "murakami-kafka", title: "海边的卡夫卡", titleEn: "Kafka on the Shore", author: "村上春树", authorEn: "Haruki Murakami", spineLabel: "海边的卡夫卡" },
      { id: "murakami-norwegian", title: "挪威的森林", titleEn: "Norwegian Wood", author: "村上春树", authorEn: "Haruki Murakami", spineLabel: "挪威的森林" },
      { id: "chen-submarine", title: "夜晚的潜水艇", titleEn: "The Submarine at Night", author: "陈春成", authorEn: "Chen Chuncheng", spineLabel: "夜晚的潜水艇" },
      { id: "duras-lover", title: "情人", titleEn: "The Lover", author: "玛格丽特·杜拉斯", authorEn: "Marguerite Duras", spineLabel: "情人" },
      { id: "duras-hiroshima", title: "广岛之恋", titleEn: "Hiroshima mon amour", author: "玛格丽特·杜拉斯", authorEn: "Marguerite Duras", spineLabel: "广岛之恋" },
    ],
  },
];

export const readingCategory = (id: ReadingCategoryId) =>
  readingCategories.find((category) => category.id === id) ?? readingCategories[0];
