import { useState } from "react";
import { readingCategories, type ReadingCategoryId } from "../data/reading";
import { useLanguage } from "../i18n";
import { Panel } from "./Panel";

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
            {isZh ? "按主题整理的选书方向 · 不记录个人阅读状态" : "A subject-based reading map · no personal reading status is implied"}
          </p>
        </div>
      </div>
    </Panel>
  );
}
