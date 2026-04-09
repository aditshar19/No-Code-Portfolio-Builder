"use client";

import { Section } from "@/types";
import { getBackgroundDesignStyles } from "@/lib/backgroundDesign";

interface ContactProps {
  content: Section["content"];
  styles: Section["styles"];
  onUpdate?: (content: Section["content"]) => void;
  isEditable?: boolean;
}

export default function Contact({ content, styles, onUpdate, isEditable = true }: ContactProps) {
  const socials = content.socials ?? ["LinkedIn", "GitHub", "Twitter"];
  const fontFamilyMap = {
    sans: "Inter, ui-sans-serif, system-ui, sans-serif",
    serif: "Playfair Display, Georgia, serif",
    poppins: "Poppins, Inter, ui-sans-serif, sans-serif",
    space: "Space Grotesk, Inter, ui-sans-serif, sans-serif",
    mono: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace",
  } as const;

  return (
    <footer
      className="px-8 text-center"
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
      <h3 className="mb-2 font-bold" style={{ fontSize: `${styles.fontSize * 1.8}px` }}>
        Get in touch
      </h3>
      <p
        contentEditable={isEditable}
        suppressContentEditableWarning={isEditable}
        onBlur={(e) => onUpdate?.({ ...content, email: e.currentTarget.innerText })}
        className="mb-6 outline-none"
        style={{ fontSize: `${styles.fontSize * 1.2}px` }}
      >
        {content.email ?? "hello@example.com"}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4" style={{ fontSize: `${Math.max(12, styles.fontSize * 0.95)}px` }}>
        {socials.map((social, index) => (
          <span
            key={`${social}-${index}`}
            contentEditable={isEditable}
            suppressContentEditableWarning={isEditable}
            onBlur={(e) => {
              if (!onUpdate) return;
              const next = [...socials];
              next[index] = e.currentTarget.innerText;
              onUpdate({ ...content, socials: next });
            }}
            className="rounded-full border border-slate-300 px-4 py-2 outline-none"
          >
            {social}
          </span>
        ))}
      </div>
    </footer>
  );
}
