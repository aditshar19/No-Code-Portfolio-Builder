"use client";

import { Section } from "@/types";
import Image from "next/image";
import { getBackgroundDesignStyles } from "@/lib/backgroundDesign";

interface ProjectGridProps {
  content: Section["content"];
  styles: Section["styles"];
  onUpdate?: (content: Section["content"]) => void;
  isEditable?: boolean;
}

export default function ProjectGrid({ content, styles, onUpdate, isEditable = true }: ProjectGridProps) {
  const items = content.items || [];
  const fontFamilyMap = {
    sans: "Inter, ui-sans-serif, system-ui, sans-serif",
    serif: "Playfair Display, Georgia, serif",
    poppins: "Poppins, Inter, ui-sans-serif, sans-serif",
    space: "Space Grotesk, Inter, ui-sans-serif, sans-serif",
    mono: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace",
  } as const;

  const roundedClass = styles.cardRounded ? "rounded-2xl" : "rounded-md";

  return (
    <div
      className="px-8"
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
      <h2 className="mb-6 text-center font-bold" style={{ fontSize: `${styles.fontSize * 1.8}px` }}>
        Projects
      </h2>
      {items.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
          Add your first project from the Inspector panel.
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        {items.map((p, i: number) => (
          <div
            key={i}
            className={`flex min-h-[340px] flex-col border border-slate-200 bg-slate-50 p-4 text-center shadow-sm ${roundedClass}`}
          >
            {p.imageUrl ? (
              <Image
                src={p.imageUrl}
                alt={p.title}
                width={900}
                height={560}
                unoptimized
                className={`mb-4 max-h-[260px] w-full flex-1 object-contain bg-white/80 p-1 ${roundedClass}`}
              />
            ) : (
              <div className={`mb-4 flex min-h-[220px] w-full flex-1 items-center justify-center bg-indigo-100/60 text-xs font-semibold text-slate-500 ${roundedClass}`}>
                Add an image URL in the Inspector
              </div>
            )}
            <p
              contentEditable={isEditable}
              suppressContentEditableWarning={isEditable}
              onBlur={(e) => {
                if (!onUpdate) return;
                const next = [...items];
                next[i] = { ...next[i], title: e.currentTarget.innerText };
                onUpdate({ ...content, items: next });
              }}
              className="font-bold text-slate-900 outline-none"
              style={{ fontSize: `${styles.fontSize}px` }}
            >
              {p.title}
            </p>
            <p
              contentEditable={isEditable}
              suppressContentEditableWarning={isEditable}
              onBlur={(e) => {
                if (!onUpdate) return;
                const next = [...items];
                next[i] = { ...next[i], cat: e.currentTarget.innerText };
                onUpdate({ ...content, items: next });
              }}
              className="uppercase text-slate-500 outline-none"
              style={{ fontSize: `${Math.max(10, styles.fontSize * 0.7)}px` }}
            >
              {p.cat}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}