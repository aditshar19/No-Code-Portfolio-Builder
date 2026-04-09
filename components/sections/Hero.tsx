"use client";

import { Section } from "@/types";
import { getBackgroundDesignStyles } from "@/lib/backgroundDesign";

interface HeroProps {
  content: Section["content"];
  styles: Section["styles"];
  onUpdate?: (content: Section["content"]) => void;
  isEditable?: boolean;
}

export default function Hero({ content, styles, onUpdate, isEditable = true }: HeroProps) {
  const fontFamilyMap = {
    sans: "Inter, ui-sans-serif, system-ui, sans-serif",
    serif: "Playfair Display, Georgia, serif",
    poppins: "Poppins, Inter, ui-sans-serif, sans-serif",
    space: "Space Grotesk, Inter, ui-sans-serif, sans-serif",
    mono: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace",
  } as const;

  return (
    <div 
      className="px-12 text-center transition-all group relative" 
      style={{
        paddingTop: styles.paddingY,
        paddingBottom: styles.paddingY,
        backgroundColor: styles.backgroundColor,
        color: styles.textColor,
        fontFamily: fontFamilyMap[styles.fontFamily],
        fontSize: styles.fontSize,
        lineHeight: styles.lineHeight,
        ...getBackgroundDesignStyles(styles.backgroundDesign, styles.textColor),
      }}
    >
      <h1 
        contentEditable={isEditable}
        suppressContentEditableWarning={isEditable}
        onBlur={(e) => onUpdate?.({ ...content, title: e.currentTarget.innerText })}
        className={`font-black mb-4 rounded px-2 ${isEditable ? "outline-none focus:ring-2 ring-indigo-400" : ""}`}
        style={{ fontSize: `${styles.fontSize * 3}px`, lineHeight: Math.max(1.05, styles.lineHeight - 0.2) }}
      >
        {content.title}
      </h1>
      <p 
        contentEditable={isEditable}
        suppressContentEditableWarning={isEditable}
        onBlur={(e) => onUpdate?.({ ...content, subtitle: e.currentTarget.innerText })}
        className={`opacity-80 max-w-2xl mx-auto rounded px-2 ${isEditable ? "outline-none focus:ring-2 ring-indigo-400" : ""}`}
        style={{ fontSize: `${styles.fontSize * 1.25}px` }}
      >
        {content.subtitle}
      </p>
    </div>
  );
}