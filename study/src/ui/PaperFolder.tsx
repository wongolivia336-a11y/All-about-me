import { useId } from "react";
import type { EducationFolder } from "../data/education";
import "./PaperFolder.css";

/** A single folder object is shared by the Index and its opened archive. */
export function PaperFolder({ folder, language }: { folder: EducationFolder; language: "zh" | "en" }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const image = folder.files.find((file) => file.image)?.image;
  return (
    <span className="paper-folder" data-tone={folder.id} aria-hidden="true">
      <span className="paper-folder__shadow" />
      <svg className="paper-folder__back" viewBox="0 0 340 272" preserveAspectRatio="none">
        <defs><linearGradient id={`folder-back-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f8f6ec" /><stop offset="1" stopColor="#c7d2c0" /></linearGradient></defs>
        <path d="M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z" fill={`url(#folder-back-${id})`} />
      </svg>
      <span className="paper-folder__sheet paper-folder__sheet--back"><i /><i /><i /></span>
      <span className="paper-folder__sheet paper-folder__sheet--middle"><i /><i /><i /></span>
      <span className="paper-folder__sheet paper-folder__sheet--picture">{image && <img src={image} alt="" loading="lazy" decoding="async" />}</span>
      <span className="paper-folder__front">
        <svg viewBox="0 0 340 198" preserveAspectRatio="none">
          <defs><linearGradient id={`folder-glass-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff" stopOpacity=".77" /><stop offset=".52" stopColor="#edf2ea" stopOpacity=".60" /><stop offset="1" stopColor="#c1d1bd" stopOpacity=".73" /></linearGradient></defs>
          <path d="M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 176A22 22 0 0 1 318 198L22 198A22 22 0 0 1 0 176Z" fill={`url(#folder-glass-${id})`} />
        </svg>
        <span className="paper-folder__label"><strong>{folder.title[language]}</strong><small>{folder.subtitle[language]}</small></span>
        <span className="paper-folder__glint" />
      </span>
    </span>
  );
}
