import { useLanguage } from "../i18n";
import "./LanguageSwitch.css";

export function LanguageSwitch({ className = "", mode = "choices", onLanguageChange }: { className?: string; mode?: "choices" | "toggle"; onLanguageChange?: (language: "en" | "zh") => void }) {
  const { language, setLanguage, copy } = useLanguage();

  return (
    <div className={["language-switch", mode === "toggle" && "language-switch--toggle", className].filter(Boolean).join(" ")} role="group" aria-label={copy.language} data-cursor={mode === "toggle" ? "brush" : undefined}>
      {mode === "toggle" ? (
        <button
          className="language-switch__toggle"
          type="button"
          aria-pressed={language === "en"}
          aria-label={language === "zh" ? copy.switchToEnglish : copy.switchToChinese}
          title={language === "zh" ? copy.switchToEnglish : copy.switchToChinese}
          onClick={() => {
            const nextLanguage = language === "zh" ? "en" : "zh";
            if (onLanguageChange) onLanguageChange(nextLanguage);
            else setLanguage(nextLanguage);
          }}
        >
            <svg className="language-switch__brush" viewBox="0 0 120 52" aria-hidden="true" focusable="false"><use href="#v9-language-brush" /></svg>
          <span lang={language === "zh" ? "en" : "zh-CN"}>{language === "zh" ? "EN" : "中"}</span>
          <span className="language-switch__hint" aria-hidden="true">{language === "zh" ? "点这里切换中英文" : "Tap here to switch language"}</span>
        </button>
      ) : (
        <>
          <button
            type="button"
            lang="en"
            aria-pressed={language === "en"}
            aria-label={copy.switchToEnglish}
            onClick={() => setLanguage("en")}
          >
            EN
          </button>
          <button
            type="button"
            lang="zh-CN"
            aria-pressed={language === "zh"}
            aria-label={copy.switchToChinese}
            onClick={() => setLanguage("zh")}
          >
            中文
          </button>
        </>
      )}
    </div>
  );
}
