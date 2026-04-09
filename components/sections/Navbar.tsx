"use client";

import { Section } from "@/types";
import { getBackgroundDesignStyles } from "@/lib/backgroundDesign";

interface NavbarProps {
  content: Section["content"];
  styles: Section["styles"];
  onUpdate?: (content: Section["content"]) => void;
  isEditable?: boolean;
}

export default function Navbar({ content, styles, onUpdate, isEditable = true }: NavbarProps) {
  const fontFamilyMap = {
    sans: "Inter, ui-sans-serif, system-ui, sans-serif",
    serif: "Playfair Display, Georgia, serif",
    poppins: "Poppins, Inter, ui-sans-serif, sans-serif",
    space: "Space Grotesk, Inter, ui-sans-serif, sans-serif",
    mono: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace",
  } as const;

  return (
    <nav 
      className="w-full px-8 flex items-center justify-between border-b transition-all"
      style={{
        paddingTop: Math.max(12, Math.round(styles.paddingY / 6)),
        paddingBottom: Math.max(12, Math.round(styles.paddingY / 6)),
        backgroundColor: styles.backgroundColor,
        color: styles.textColor,
        borderColor: `${styles.textColor}20`,
        fontFamily: fontFamilyMap[styles.fontFamily],
        fontSize: styles.fontSize,
        lineHeight: styles.lineHeight,
        ...getBackgroundDesignStyles(styles.backgroundDesign, styles.textColor),
      }}
    >
      <div 
        contentEditable={isEditable}
        suppressContentEditableWarning={isEditable}
        onBlur={(e) => onUpdate?.({ ...content, logo: e.currentTarget.innerText })}
        className={`font-bold rounded px-1 ${isEditable ? "outline-none focus:ring-2 ring-indigo-400" : ""}`}
        style={{ fontSize: `${styles.fontSize * 1.3}px` }}
      >
        {content.logo || "YOUR_NAME"}
      </div>

      <div className="flex gap-6 font-medium" style={{ fontSize: `${Math.max(12, styles.fontSize * 0.9)}px` }}>
        {['About', 'Work', 'Contact'].map((item) => (
          <span key={item} className="cursor-pointer hover:opacity-60 transition">
            {item}
          </span>
        ))}
      </div>
    </nav>
  );
}