import { useRef, useState, type CSSProperties } from "react";
import { educationFolders, type EducationFolderId } from "../data/education";
import "./EducationArchive.css";

export function EducationArchive({ language, initialFolder }: { language: "zh" | "en"; initialFolder: EducationFolderId }) {
  const [folderId, setFolderId] = useState<EducationFolderId>(initialFolder);
  const [fileIndex, setFileIndex] = useState(0);
  const detailRef = useRef<HTMLElement | null>(null);
  const folder = educationFolders.find((item) => item.id === folderId) ?? educationFolders[0];
  const file = folder.files[fileIndex] ?? folder.files[0];
  const zh = language === "zh";

  const chooseFolder = (id: EducationFolderId) => {
    if (id === folderId) return;
    setFolderId(id);
    setFileIndex(0);
  };

  const chooseFile = (index: number, fromPointer: boolean) => {
    setFileIndex(index);
    if (!fromPointer || !window.matchMedia("(max-width: 680px)").matches) return;
    window.requestAnimationFrame(() => detailRef.current?.scrollIntoView({
      block: "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    }));
  };

  return (
    <div className="quick-read-page__content quick-read-page__content--education education-archive">
      <div className="quick-read-page__intro education-archive__intro">
        <p className="quick-read-page__eyebrow">02 / {zh ? "教育与研究" : "EDUCATION & RESEARCH"}</p>
        <h1 id="quick-read-title" tabIndex={-1}>{zh ? "把学过的东西，摊开来看。" : "A folder of things I’ve learned."}</h1>
        <p>{zh ? "打开一份文件，看看它从哪里开始。" : "Choose a sheet to look a little closer."}</p>
      </div>

      <div className="education-archive__tabs" role="group" aria-label={zh ? "选择教育档案" : "Choose an education folder"}>
        {educationFolders.map((item) => (
          <button key={item.id} type="button" aria-pressed={folderId === item.id} onClick={() => chooseFolder(item.id)}>
            <span className="education-archive__tab-mark" aria-hidden="true" />{item.title[language]}
          </button>
        ))}
      </div>

      <div className="education-desk" key={folder.id}>
        <div className="education-desk__folder" aria-hidden="true">
          <span className="education-desk__shadow" />
          <span className="education-desk__back" />
          <span className="education-desk__inside education-desk__inside--back" />
          <span className="education-desk__inside education-desk__inside--front" />
          <span className="education-desk__front"><span>{folder.title[language]}</span><small>{folder.subtitle[language]}</small></span>
        </div>
        <div className="education-desk__files" role="group" aria-label={zh ? `${folder.title.zh}的文件` : `Files from ${folder.title.en}`} style={{ "--file-count": folder.files.length } as CSSProperties}>
          {folder.files.map((item, index) => (
            <div className="education-desk__file-motion" key={item.id} style={{ "--order": index, "--paper-tilt": `${[-3, 2, 4][index] ?? 0}deg`, "--spill-x": `calc(-120px - ${index * 100}%)`, "--spill-mobile-x": `calc(${((folder.files.length - 1) / 2 - index) * 100}% + ${((folder.files.length - 1) / 2 - index) * 7}px)` } as CSSProperties}>
              <button type="button" className="education-file" aria-pressed={file.id === item.id} onClick={(event) => chooseFile(index, event.detail > 0)}>
                <span className="education-file__top"><span>{String(index + 1).padStart(2, "0")}</span><span aria-hidden="true">✳</span></span>
                <strong>{item.title[language]}</strong>
                <small>{item.cardMeta[language]}</small>
                <span className="education-file__lines" aria-hidden="true"><i /><i /><i /></span>
              </button>
            </div>
          ))}
        </div>
      </div>

      <article ref={detailRef} className="education-detail" aria-live="polite">
        <div className="education-detail__copy">
          <p className="education-detail__eyebrow">{folder.title[language]} <span aria-hidden="true">/</span> {file.meta[language]}</p>
          <h2>{file.title[language]}</h2>
          <p>{file.description[language]}</p>
        </div>
        {file.image && <div className="education-detail__image"><img src={file.image} alt="" loading="lazy" decoding="async" /></div>}
      </article>
      <p className="education-archive__pending">{zh ? "论文与调研 · 题目与材料待补充" : "Papers & field notes · title and materials to come"}</p>
    </div>
  );
}
