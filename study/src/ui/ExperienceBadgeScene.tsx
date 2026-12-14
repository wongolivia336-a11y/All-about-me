import { useRef } from "react";
import { LanyardBadge, type BadgeItem } from "./IndexLanyard";
export type { BadgeItem } from "./IndexLanyard";

export function ExperienceBadgeScene({ items, selectedIndex, flippedIndex, onSelect, onFlip, onFlipBack, reducedMotion, language }: {
  items: BadgeItem[]; selectedIndex: number; flippedIndex: number | null;
  onSelect: (index: number) => void; onFlip: (index: number) => void; onFlipBack: () => void;
  reducedMotion: boolean; language: "en" | "zh";
}) {
  const cards = useRef<Array<HTMLButtonElement | null>>([]);
  return (
    <div className="fh-lanyard-reader" role="group" aria-label={language === "zh" ? "可翻面的实习工牌" : "Interactive internship badge"}>
      {items.map((item, index) => (
        <LanyardBadge key={item.title} item={item} language={language} reducedMotion={reducedMotion}
          cardRef={node => { cards.current[index] = node; }}
          flipped={flippedIndex === index} onFocus={() => onSelect(index)}
          onArrow={items.length > 1 ? step => cards.current[(selectedIndex + step + items.length) % items.length]?.focus() : undefined}
          turn={() => {
            if (flippedIndex === index) return onFlipBack();
            onSelect(index);
            onFlip(index);
          }} />
      ))}
    </div>
  );
}
