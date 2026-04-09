"use client";

import { Section } from "@/types";
import { getBackgroundDesignStyles } from "@/lib/backgroundDesign";

interface ExperienceProps {
  content: Section["content"];
  styles: Section["styles"];
  onUpdate?: (content: Section["content"]) => void;
  isEditable?: boolean;
}

export default function Experience({
  content,
  styles,
  onUpdate,
  isEditable = true,
}: ExperienceProps) {
  const mode = content.mode ?? "experience";
  const experiences = content.experiences ?? [];
  const skills = content.skills ?? [];
  const fontFamilyMap = {
    sans: "Inter, ui-sans-serif, system-ui, sans-serif",
    serif: "Playfair Display, Georgia, serif",
    poppins: "Poppins, Inter, ui-sans-serif, sans-serif",
    space: "Space Grotesk, Inter, ui-sans-serif, sans-serif",
    mono: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace",
  } as const;

  return (
    <section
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
        {mode === "skills" ? "Skills" : "Experience"}
      </h2>

      {mode === "experience" ? (
        <div className="space-y-4">
          {experiences.map((exp, index) => (
            <div key={`${exp.company}-${index}`} className="rounded-xl border border-slate-200 p-4">
              <p
                contentEditable={isEditable}
                suppressContentEditableWarning={isEditable}
                onBlur={(e) => {
                  if (!onUpdate) return;
                  const next = [...experiences];
                  next[index] = { ...next[index], role: e.currentTarget.innerText };
                  onUpdate({ ...content, experiences: next });
                }}
                className="font-semibold outline-none"
                style={{ fontSize: `${styles.fontSize * 1.1}px` }}
              >
                {exp.role}
              </p>
              <p className="opacity-80" style={{ fontSize: `${Math.max(12, styles.fontSize * 0.9)}px` }}>
                {exp.company} - {exp.period}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-3">
          {skills.map((skill, index) => (
            <span
              key={`${skill}-${index}`}
              contentEditable={isEditable}
              suppressContentEditableWarning={isEditable}
              onBlur={(e) => {
                if (!onUpdate) return;
                const next = [...skills];
                next[index] = e.currentTarget.innerText;
                onUpdate({ ...content, skills: next });
              }}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 font-medium outline-none"
              style={{ fontSize: `${Math.max(12, styles.fontSize * 0.9)}px` }}
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
