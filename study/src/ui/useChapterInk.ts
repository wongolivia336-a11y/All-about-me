import { useEffect, useState, type RefObject } from "react";

const chapters = ["works", "about", "journal", "experience", "education", "manifesto", "closing"];

/** Read layout when the sheet changes size, never on every pointer or scroll event. */
export function useChapterInk(rootRef: RefObject<HTMLElement | null>, active: boolean, reduced: boolean) {
  const [chapter, setChapter] = useState("index");
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return;
    const nav = root.querySelector<HTMLElement>(".v9-page .nav");
    const trail = nav?.querySelector<HTMLElement>(".ink-trail");
    const parts = chapters.map(id => root.querySelector<HTMLElement>("#" + id))
      .filter((el): el is HTMLElement => !!el)
      .map(el => ({
        el, top: 0, line: el.querySelector<SVGPathElement>(".section-heading .ink-line path"),
        petal: nav?.querySelector<SVGElement>('[data-petal="' + el.id + '"]'),
      }));
    let height = 0, range = 1, frame = 0, current = "";
    const update = () => {
      const scroll = root.scrollTop;
      const point = scroll + height * .37;
      let selected = "index";
      for (const { el, top, line, petal } of parts) {
        if (top <= point) selected = el.id;
        if (!line || !petal) continue;
        // Unroll each signature in the lower half of the viewport. On the
        // way back up, lift the ink back out of the corresponding leaf.
        const amount = reduced ? 1 : Math.max(0, Math.min(1, (scroll + height * .93 - top) / (height * .30)));
        const offset = String(Math.round((1 - amount) * 1000) / 1000);
        if (line.style.strokeDashoffset !== offset) line.style.strokeDashoffset = offset;
        petal.toggleAttribute("data-printed", top <= point);
      }
      if (scroll >= range - 1) selected = "closing";
      if (selected !== current) {
        current = selected;
        setChapter(selected);
      }
      if (trail && !reduced) trail.style.transform = "scaleX(" + Math.min(1, Math.max(0, scroll / range)) + ")";
    };
    const measure = () => {
      const origin = root.getBoundingClientRect().top - root.scrollTop;
      height = root.clientHeight;
      range = Math.max(1, root.scrollHeight - height);
      for (const part of parts) part.top = part.el.getBoundingClientRect().top - origin;
      update();
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); }); };
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    for (const section of root.querySelectorAll(".v9-page > section, .v9-page > footer, .v9-page .record")) observer.observe(section);
    root.addEventListener("scroll", schedule, { passive: true });
    measure();
    return () => {
      root.removeEventListener("scroll", schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [rootRef, active, reduced]);
  return chapter;
}
