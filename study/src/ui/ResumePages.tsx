import { useReaderState } from "./useReaderState";
import { useLanguage } from "../i18n";
import { tactileFeedback } from "../interaction/tactile";
import { PlateReader } from "./PlateReader";
import "./ResumePages.css";

const sheets = [
  { zh: "教育、实习与荣誉", en: "Education, internship and awards" },
  { zh: "项目、产品观察与校园经历", en: "Projects, product notes and campus life" },
];
const pageUrl = (page: number) => `/visuals/resume/full-${page + 1}.svg`;

export function ResumePages() {
  const { language } = useLanguage();
  const zh = language === "zh";
  const [current, setCurrent] = useReaderState<number>("resumePage");

  function turnTo(page: number) {
    tactileFeedback("paper");
    setCurrent(page);
  }

  return (
    <div className="resume-pages">
      <div className="resume-pages__heading">
        <strong>{zh ? "中文简历" : "Résumé in Chinese"}</strong>
        <span>{zh ? "任选一页，全屏阅读" : "Select a page to read it full screen"}</span>
      </div>
      <div className="resume-pages__pair">
        {sheets.map((sheet, page) => (
          <button key={sheet.en} type="button" aria-haspopup="dialog" data-cursor="zoom"
            aria-label={zh ? `全屏阅读第 ${page + 1} 页，${sheet.zh}` : `View page ${page + 1} full screen, ${sheet.en}`}
            onClick={() => turnTo(page)}>
            <img src={pageUrl(page)} alt="" width="595" height="842" draggable={false} />
            <span><b>0{page + 1}</b> {sheet[language]}</span>
          </button>
        ))}
      </div>
      {current !== null && (
        <PlateReader title={zh ? `王心蕊 · 简历第 ${current + 1} 页` : `Olivia Wong · Résumé page ${current + 1}`}
          description={sheets[current][language]} back={zh ? "返回文字版" : "Back to text"}
          folio={`${current + 1} / ${sheets.length}`} full={pageUrl(current)} aspectRatio="595 / 842"
          pages={{ current, count: sheets.length, turnTo }}
          crop={{ x: 0.5, y: 0, level: 0 }} close={() => setCurrent(null)} />
      )}
    </div>
  );
}
