"use client";

import { BackgroundDesignVariant, FontFamilyVariant, Section } from "@/types";

interface InspectorProps {
  selectedSection: Section | null;
  onChangeBackground: (id: string, value: string) => void;
  onChangeText: (id: string, value: string) => void;
  onChangeFontSize: (id: string, value: number) => void;
  onChangeLineHeight: (id: string, value: number) => void;
  onChangeBackgroundDesign: (id: string, value: BackgroundDesignVariant) => void;
  onChangePadding: (id: string, value: number) => void;
  onToggleCardRadius: (id: string) => void;
  onChangeFont: (id: string, value: FontFamilyVariant) => void;
  onAddProject: (id: string) => void;
  onRemoveProject: (id: string, index: number) => void;
  onUpdateProjectImage: (id: string, index: number, value: string) => void;
  onDuplicate: (id: string) => void;
  onResetStyles: (id: string) => void;
  onAutoFixContrast: (id: string) => void;
  onDelete: (id: string) => void;
}

const COLORS = [
  "#ffffff",
  "#f8fafc",
  "#e2e8f0",
  "#111827",
  "#0f172a",
  "#6366f1",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#84cc16",
  "#f59e0b",
  "#f97316",
  "#ef4444",
  "#ec4899",
  "#f43f5e",
];

const hexToRgb = (hex: string) => {
  const value = hex.replace("#", "");
  const normalized = value.length === 3 ? value.split("").map((char) => `${char}${char}`).join("") : value;
  const int = Number.parseInt(normalized, 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
};

const toLinear = (channel: number) => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const relativeLuminance = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
};

const contrastRatio = (bg: string, text: string) => {
  const l1 = relativeLuminance(bg);
  const l2 = relativeLuminance(text);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
};

export default function Inspector({
  selectedSection,
  onChangeBackground,
  onChangeText,
  onChangeFontSize,
  onChangeLineHeight,
  onChangeBackgroundDesign,
  onChangePadding,
  onToggleCardRadius,
  onChangeFont,
  onAddProject,
  onRemoveProject,
  onUpdateProjectImage,
  onDuplicate,
  onResetStyles,
  onAutoFixContrast,
  onDelete,
}: InspectorProps) {
  const selectedSectionId = selectedSection?.id ?? null;
  const bg = selectedSection?.styles.backgroundColor ?? "#ffffff";
  const text = selectedSection?.styles.textColor ?? "#111827";
  const ratio = contrastRatio(bg, text);
  const aaPass = ratio >= 4.5;
  const aaaPass = ratio >= 7;

  return (
    <aside className="h-full w-80 overflow-y-auto border-l border-white/50 bg-white/70 p-6 shadow-2xl backdrop-blur-lg">
      <h3 className="mb-6 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
        Styling
      </h3>

      {selectedSectionId ? (
        <div className="space-y-8">
          <div>
            <label className="mb-3 block text-xs font-bold text-slate-500">
              Background Color
            </label>
            <div className="grid grid-cols-5 gap-2">
              {COLORS.map((color) => (
                <button
                  key={`bg-${color}`}
                  onClick={() => onChangeBackground(selectedSectionId, color)}
                  className="h-8 w-8 rounded-full border"
                  style={{ backgroundColor: color }}
                  aria-label={`Set background color ${color}`}
                />
              ))}
            </div>
            <input
              type="color"
              value={selectedSection?.styles.backgroundColor ?? "#ffffff"}
              onChange={(e) => onChangeBackground(selectedSectionId, e.target.value)}
              className="mt-3 h-9 w-full cursor-pointer rounded border bg-white p-1"
            />
          </div>

          <div>
            <label className="mb-3 block text-xs font-bold text-slate-500">
              Text Color
            </label>
            <div className="grid grid-cols-5 gap-2">
              {COLORS.map((color) => (
                <button
                  key={`text-${color}`}
                  onClick={() => onChangeText(selectedSectionId, color)}
                  className="h-8 w-8 rounded-full border"
                  style={{ backgroundColor: color }}
                  aria-label={`Set text color ${color}`}
                />
              ))}
            </div>
            <input
              type="color"
              value={selectedSection?.styles.textColor ?? "#111827"}
              onChange={(e) => onChangeText(selectedSectionId, e.target.value)}
              className="mt-3 h-9 w-full cursor-pointer rounded border bg-white p-1"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Contrast
              </span>
              <span className="text-xs font-semibold text-slate-700">{ratio.toFixed(2)}:1</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`rounded-full px-2 py-1 font-semibold ${
                  aaPass ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                }`}
              >
                AA {aaPass ? "Pass" : "Fail"}
              </span>
              <span
                className={`rounded-full px-2 py-1 font-semibold ${
                  aaaPass ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                }`}
              >
                AAA {aaaPass ? "Pass" : "Fail"}
              </span>
            </div>
            {!aaPass && (
              <p className="mt-2 text-xs text-rose-600">
                Increase contrast for better readability and accessibility.
              </p>
            )}
            <button
              onClick={() => onAutoFixContrast(selectedSectionId)}
              className="mt-3 w-full rounded-md border bg-white px-2 py-1 text-xs font-semibold text-slate-700"
            >
              Auto Fix Contrast
            </button>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-500">
              Spacing (Top / Bottom)
            </label>
            <input
              type="range"
              min={24}
              max={180}
              value={selectedSection?.styles.paddingY ?? 72}
              onChange={(e) => onChangePadding(selectedSectionId, Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-500">
              Typography
            </label>
            <select
              value={selectedSection?.styles.fontFamily ?? "sans"}
              onChange={(e) => onChangeFont(selectedSectionId, e.target.value as FontFamilyVariant)}
              className="w-full rounded-lg border bg-white px-3 py-2 text-sm"
            >
              <option value="sans">Inter</option>
              <option value="serif">Playfair Display</option>
              <option value="poppins">Poppins</option>
              <option value="space">Space Grotesk</option>
              <option value="mono">JetBrains Mono</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-500">
              Background Design
            </label>
            <select
              value={selectedSection?.styles.backgroundDesign ?? "none"}
              onChange={(e) =>
                onChangeBackgroundDesign(selectedSectionId, e.target.value as BackgroundDesignVariant)
              }
              className="w-full rounded-lg border bg-white px-3 py-2 text-sm"
            >
              <option value="none">None</option>
              <option value="grid">Grid</option>
              <option value="dots">Dots</option>
              <option value="diagonal">Diagonal Lines</option>
              <option value="radial">Radial Glow</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-500">
              Font Size ({selectedSection?.styles.fontSize ?? 16}px)
            </label>
            <input
              type="range"
              min={12}
              max={24}
              value={selectedSection?.styles.fontSize ?? 16}
              onChange={(e) => onChangeFontSize(selectedSectionId, Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-500">
              Line Height ({selectedSection?.styles.lineHeight ?? 1.6})
            </label>
            <input
              type="range"
              min={1}
              max={2}
              step={0.1}
              value={selectedSection?.styles.lineHeight ?? 1.6}
              onChange={(e) => onChangeLineHeight(selectedSectionId, Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          {selectedSection?.type === "PROJECTS" && (
            <div className="space-y-4 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">Project Cards</span>
                <button
                  onClick={() => onToggleCardRadius(selectedSectionId)}
                  className="rounded-md border px-2 py-1 text-xs font-semibold"
                >
                  {selectedSection.styles.cardRounded ? "Rounded" : "Square-ish"}
                </button>
              </div>

              <button
                onClick={() => onAddProject(selectedSectionId)}
                className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white"
              >
                Add New Project
              </button>

              <div className="space-y-3">
                {(selectedSection.content.items ?? []).map((item, index) => (
                  <div key={`${item.title}-${index}`} className="space-y-2 rounded-lg border p-2">
                    <input
                      value={item.imageUrl ?? ""}
                      onChange={(e) => onUpdateProjectImage(selectedSectionId, index, e.target.value)}
                      placeholder="Image URL"
                      className="w-full rounded-md border px-2 py-1 text-xs"
                    />
                    <button
                      onClick={() => onRemoveProject(selectedSectionId, index)}
                      className="w-full rounded-md border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-600"
                    >
                      Remove Project
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onDuplicate(selectedSectionId)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Duplicate
            </button>
            <button
              onClick={() => onResetStyles(selectedSectionId)}
              className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
            >
              Reset Style
            </button>
          </div>

          <button
            onClick={() => onDelete(selectedSectionId)}
            className="w-full rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
          >
            Delete Section
          </button>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-slate-300">
            ?
          </div>
          <p className="text-sm italic text-slate-400">
            Select a section on canvas to inspect.
          </p>
        </div>
      )}
    </aside>
  );
}
