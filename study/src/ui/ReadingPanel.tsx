import { useState } from "react";
import { readingCategories, type ReadingCategoryId } from "../data/reading";
import { useLanguage } from "../i18n";
import { Panel } from "./Panel";

const shelfNotes: Record<ReadingCategoryId, { zh: string; en: string }> = {
  design: {
    zh: "上用户研究课时，我一直在想，把 guilty pleasure 拆成内疚和快乐，那点滋味还在吗？",
    en: "In user research class I kept wondering what was left of a guilty pleasure once you’d sorted the guilt from the pleasure.",
  },
  phenomenology: {
    zh: "闭上眼睛想一想自己的房间。你是站在屋里，还是像现在这样，从外面往里看？",
    en: "Picture your room with your eyes closed. Are you standing inside it or looking in from out here?",
  },
  psychoanalysis: {
    zh: "我梦见过一张铺满练习册的小床。每一本都摊得平平整整，独独没给睡觉的人留地方。",
    en: "I once dreamt of a child’s bed covered in exercise books. Every one lay perfectly flat and open. There was no room for the child.",
  },
  literature: {
    zh: "写《作茧》时，我让一个年轻诗人做了个梦。梦里有四只火鸡围着火跳舞。",
    en: "I gave the young poet in my story Cocoon a dream. In it, four turkeys dance around a fire.",
  },
};

export function ReadingPanel() {
  const { language } = useLanguage();
  const [selected, setSelected] = useState<ReadingCategoryId>("design");
  const category = readingCategories.find((item) => item.id === selected) ?? readingCategories[0];
  const isZh = language === "zh";

  return (
    <Panel className="panel--wide panel--reading">
      <div className="reading-panel">
        <div className="reading-panel__tabs" role="tablist" aria-label={isZh ? "书目分类" : "Reading categories"}>
          {readingCategories.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected === item.id}
              className="reading-panel__tab"
              style={{ "--reading-accent": item.color } as React.CSSProperties}
              onClick={() => setSelected(item.id)}
            >
              {isZh ? item.label : item.labelEn}
            </button>
          ))}
        </div>

        <div className="reading-panel__section" role="tabpanel">
          <div className="reading-panel__section-head">
            <span className="reading-panel__marker" style={{ backgroundColor: category.color }} />
            <h3>{isZh ? category.label : category.labelEn}</h3>
            <span className="reading-panel__count">{String(category.books.length).padStart(2, "0")}</span>
          </div>
          <div className="reading-panel__books">
            {category.books.map((book, index) => (
              <article className="reading-book" key={book.id}>
                <span className="reading-book__index">{String(index + 1).padStart(2, "0")}</span>
                <span className="reading-book__spine" style={{ backgroundColor: category.color }} aria-hidden="true" />
                <div className="reading-book__copy">
                  <h4>{isZh ? book.title : book.titleEn}</h4>
                  <p>{isZh ? book.author : book.authorEn}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="reading-panel__note">
            {shelfNotes[category.id][language]}
          </p>
        </div>
      </div>
    </Panel>
  );
}
