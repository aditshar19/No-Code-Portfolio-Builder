"use client";
import { useCallback, useEffect, useState } from "react";
import { v4 as uuid } from "uuid";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Check, Copy, Redo2, Undo2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import Sidebar from "@/components/editor/Sidebar";
import Inspector from "@/components/editor/Inspector";
import Hero from "@/components/sections/Hero";
import Navbar from "@/components/sections/Navbar";
import ProjectGrid from "@/components/sections/ProjectGrid";
import Experience from "@/components/sections/Experience";
import Contact from "@/components/sections/Contact";
import { supabase } from "@/lib/supabase";
import { BackgroundDesignVariant, Section, SectionType } from "@/types";

const DEFAULT_STYLES: Section["styles"] = {
  backgroundColor: "#ffffff",
  textColor: "#0f172a",
  paddingY: 72,
  fontFamily: "sans",
  fontSize: 16,
  lineHeight: 1.6,
  cardRounded: true,
  backgroundDesign: "none",
};

interface SavedVersion {
  id: string;
  savedAt: string;
  sections: Section[];
}

export default function Editor() {
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<Section[][]>([]);
  const [future, setFuture] = useState<Section[][]>([]);
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [isPublishing, setIsPublishing] = useState(false);
  const [lastPublishedSlug, setLastPublishedSlug] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [slugInput, setSlugInput] = useState("");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [versions, setVersions] = useState<SavedVersion[]>([]);

  useEffect(() => {
    const saved = window.localStorage.getItem("current_project");
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as Section[];
      Promise.resolve().then(() => setSections(parsed));
    } catch {
      window.localStorage.removeItem("current_project");
    }
  }, []);

  useEffect(() => {
    const raw = window.localStorage.getItem("project_versions");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as SavedVersion[];
      Promise.resolve().then(() => setVersions(parsed));
    } catch {
      window.localStorage.removeItem("project_versions");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("current_project", JSON.stringify(sections));
    if (sections.length > 0) {
      Promise.resolve().then(() =>
        setLastSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })),
      );
    }
  }, [sections]);

  useEffect(() => {
    if (sections.length === 0) return;
    const timer = window.setTimeout(() => {
      setVersions((prev) => {
        const snapshot: SavedVersion = {
          id: uuid(),
          savedAt: new Date().toISOString(),
          sections,
        };
        const next = [snapshot, ...prev].slice(0, 20);
        window.localStorage.setItem("project_versions", JSON.stringify(next));
        return next;
      });
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [sections]);

  const applySectionUpdate = useCallback(
    (updater: Section[] | ((prev: Section[]) => Section[]), options?: { trackHistory?: boolean }) => {
      const trackHistory = options?.trackHistory ?? true;
      setSections((prev) => {
        const next = typeof updater === "function" ? (updater as (prev: Section[]) => Section[])(prev) : updater;
        if (trackHistory && JSON.stringify(prev) !== JSON.stringify(next)) {
          Promise.resolve().then(() => {
            setHistory((stack) => [...stack.slice(-49), prev]);
            setFuture([]);
          });
        }
        return next;
      });
    },
    [],
  );

  const createDefaultSection = (type: SectionType): Section => {
    if (type === "NAVBAR") {
      return {
        id: uuid(),
        type,
        content: { logo: "Astrafolio" },
        styles: { ...DEFAULT_STYLES, paddingY: 32 },
      };
    }

    if (type === "HERO") {
      return {
        id: uuid(),
        type,
        content: {
          title: "Click to edit your headline",
          subtitle: "Show your value in one crisp sentence.",
        },
        styles: { ...DEFAULT_STYLES },
      };
    }

    if (type === "PROJECTS") {
      return {
        id: uuid(),
        type,
        content: {
          items: [
            { title: "Project One", cat: "Branding", imageUrl: "" },
            { title: "Project Two", cat: "Product", imageUrl: "" },
          ],
        },
        styles: { ...DEFAULT_STYLES },
      };
    }

    if (type === "EXPERIENCE") {
      return {
        id: uuid(),
        type,
        content: {
          mode: "experience",
          experiences: [{ role: "Frontend Engineer", company: "Acme Studio", period: "2024 - Present" }],
          skills: ["React", "Next.js", "Tailwind"],
        },
        styles: { ...DEFAULT_STYLES },
      };
    }

    return {
      id: uuid(),
      type,
      content: { email: "hello@example.com", socials: ["LinkedIn", "GitHub", "Dribbble"] },
      styles: { ...DEFAULT_STYLES },
    };
  };

  const addSection = (type: SectionType) => {
    const newSection = createDefaultSection(type);
    applySectionUpdate((prev) => {
      if (type === "NAVBAR") {
        return [newSection, ...prev.filter((section) => section.type !== "NAVBAR")];
      }
      return [...prev, newSection];
    });
    setSelectedId(newSection.id);
  };

  const updateSectionContent = (id: string, newContent: Section["content"]) => {
    applySectionUpdate((prev) =>
      prev.map((section) =>
        section.id === id ? { ...section, content: { ...section.content, ...newContent } } : section,
      ),
    );
  };

  const updateSectionStyle = (id: string, key: "backgroundColor" | "textColor", value: string) => {
    applySectionUpdate((prev) =>
      prev.map((section) =>
        section.id === id ? { ...section, styles: { ...section.styles, [key]: value } } : section,
      ),
    );
  };

  const updateExtendedStyle = <K extends keyof Section["styles"]>(id: string, key: K, value: Section["styles"][K]) => {
    applySectionUpdate((prev) =>
      prev.map((section) =>
        section.id === id ? { ...section, styles: { ...DEFAULT_STYLES, ...section.styles, [key]: value } } : section,
      ),
    );
  };

  const deleteSection = (id: string) => {
    applySectionUpdate((prev) => prev.filter((section) => section.id !== id));
    setSelectedId((prev) => (prev === id ? null : prev));
    toast.success("Section deleted");
  };

  const duplicateSection = (id: string) => {
    applySectionUpdate((prev) => {
      const index = prev.findIndex((section) => section.id === id);
      if (index === -1) return prev;
      const target = prev[index];
      if (target.type === "NAVBAR") {
        toast.error("Navbar can exist only once");
        return prev;
      }
      const duplicate = { ...target, id: uuid() };
      const next = [...prev];
      next.splice(index + 1, 0, duplicate);
      setSelectedId(duplicate.id);
      return next;
    });
    toast.success("Section duplicated");
  };

  const resetSectionStyles = (id: string) => {
    applySectionUpdate((prev) =>
      prev.map((section) =>
        section.id === id
          ? {
              ...section,
              styles: {
                ...DEFAULT_STYLES,
                paddingY: section.type === "NAVBAR" ? 32 : DEFAULT_STYLES.paddingY,
              },
            }
          : section,
      ),
    );
    toast.success("Styles reset");
  };

  const autoFixContrast = (id: string) => {
    applySectionUpdate((prev) =>
      prev.map((section) => {
        if (section.id !== id) return section;
        const bg = section.styles.backgroundColor;
        const textCandidates = ["#111827", "#f8fafc"];
        const ratioFor = (bgColor: string, textColor: string) => {
          const hexToRgb = (hex: string) => {
            const value = hex.replace("#", "");
            const int = Number.parseInt(value, 16);
            return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
          };
          const toLinear = (channel: number) => {
            const c = channel / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          };
          const lum = (hex: string) => {
            const { r, g, b } = hexToRgb(hex);
            return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
          };
          const l1 = lum(bgColor);
          const l2 = lum(textColor);
          const lighter = Math.max(l1, l2);
          const darker = Math.min(l1, l2);
          return (lighter + 0.05) / (darker + 0.05);
        };

        const bestText = textCandidates.sort((a, b) => ratioFor(bg, b) - ratioFor(bg, a))[0];
        return { ...section, styles: { ...section.styles, textColor: bestText } };
      }),
    );
    toast.success("Contrast auto-fixed");
  };

  const moveSection = (id: string, direction: "up" | "down") => {
    applySectionUpdate((prev) => {
      const index = prev.findIndex((section) => section.id === id);
      if (index === -1) return prev;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;

      const next = [...prev];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      const navbar = next.find((section) => section.type === "NAVBAR");
      const withoutNavbar = next.filter((section) => section.type !== "NAVBAR");
      return navbar ? [navbar, ...withoutNavbar] : next;
    });
  };

  const addProject = (id: string) => {
    applySectionUpdate((prev) =>
      prev.map((section) => {
        if (section.id !== id) return section;
        const items = section.content.items ?? [];
        return {
          ...section,
          content: { ...section.content, items: [...items, { title: "New Project", cat: "Category", imageUrl: "" }] },
        };
      }),
    );
  };

  const removeProject = (id: string, index: number) => {
    applySectionUpdate((prev) =>
      prev.map((section) => {
        if (section.id !== id) return section;
        const items = [...(section.content.items ?? [])];
        items.splice(index, 1);
        return { ...section, content: { ...section.content, items } };
      }),
    );
  };

  const updateProjectImage = (id: string, index: number, value: string) => {
    applySectionUpdate((prev) =>
      prev.map((section) => {
        if (section.id !== id) return section;
        const items = [...(section.content.items ?? [])];
        items[index] = { ...items[index], imageUrl: value };
        return { ...section, content: { ...section.content, items } };
      }),
    );
  };

  const applyTheme = (theme: "dark" | "soft" | "contrast" | "ocean" | "midnight" | "sunset") => {
    const palettes = {
      dark: { backgroundColor: "#0f172a", textColor: "#f8fafc" },
      soft: { backgroundColor: "#fff7ed", textColor: "#431407" },
      contrast: { backgroundColor: "#ffffff", textColor: "#111827" },
      ocean: { backgroundColor: "#ecfeff", textColor: "#164e63" },
      midnight: { backgroundColor: "#1e1b4b", textColor: "#e0e7ff" },
      sunset: { backgroundColor: "#fff1f2", textColor: "#881337" },
    };
    const palette = palettes[theme];

    applySectionUpdate((prev) =>
      prev.map((section) => ({
        ...section,
        styles: { ...DEFAULT_STYLES, ...section.styles, ...palette },
      })),
    );
    toast.success("Theme applied");
  };

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((stack) => stack.slice(0, -1));
    setFuture((stack) => [sections, ...stack.slice(0, 49)]);
    applySectionUpdate(previous, { trackHistory: false });
    setSelectedId((current) => (current && previous.some((entry) => entry.id === current) ? current : null));
    toast("Undid last action");
  }, [applySectionUpdate, history, sections]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((stack) => stack.slice(1));
    setHistory((stack) => [...stack.slice(-49), sections]);
    applySectionUpdate(next, { trackHistory: false });
    setSelectedId((current) => (current && next.some((entry) => entry.id === current) ? current : null));
    toast("Redid action");
  }, [applySectionUpdate, future, sections]);

  const openPublishModal = useCallback(() => {
    if (sections.length === 0) {
      toast.error("Add at least one section before publishing");
      return;
    }
    setSlugInput(lastPublishedSlug ?? "");
    setIsPublishModalOpen(true);
  }, [lastPublishedSlug, sections.length]);

  const restoreVersion = (version: SavedVersion) => {
    applySectionUpdate(version.sections);
    setSelectedId(null);
    setIsHistoryOpen(false);
    toast.success("Version restored");
  };

  const clearVersions = () => {
    setVersions([]);
    window.localStorage.removeItem("project_versions");
    toast.success("Version history cleared");
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        openPublishModal();
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
        return;
      }

      if (
        (event.ctrlKey || event.metaKey) &&
        ((event.key.toLowerCase() === "z" && event.shiftKey) || event.key.toLowerCase() === "y")
      ) {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openPublishModal, redo, undo]);

  const publishPortfolio = async () => {
    const slug = slugInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) {
      toast.error("Invalid slug. Use letters, numbers, and hyphens only");
      return;
    }

    setIsPublishing(true);
    const { error } = await supabase
      .from("portfolios")
      .upsert({ slug, config: sections }, { onConflict: "slug" });
    setIsPublishing(false);

    if (error) {
      toast.error(`Publish failed: ${error.message}`);
      return;
    }

    setLastPublishedSlug(slug);
    setPublishedUrl(`${window.location.origin}/${slug}`);
    setIsPublishModalOpen(false);
    toast.success("Portfolio published");
  };

  return (
    <div className="h-screen flex flex-col bg-[#f8f9fb] text-slate-900 font-sans">
      <nav className="h-14 bg-white border-b flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Home
          </Link>
          <span className="font-black tracking-tighter text-xl">Astrafolio</span>
          <div className="h-6 w-[1px] bg-slate-200" />
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setViewMode("desktop")}
              className={`px-3 py-1 text-xs font-bold rounded ${viewMode === "desktop" ? "bg-white shadow-sm" : "text-slate-500"}`}
            >Desktop</button>
            <button 
              onClick={() => setViewMode("mobile")}
              className={`px-3 py-1 text-xs font-bold rounded ${viewMode === "mobile" ? "bg-white shadow-sm" : "text-slate-500"}`}
            >Mobile</button>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setIsHistoryOpen(true)}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            title="History and autosaves"
          >
            History
          </button>
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="rounded-full border border-slate-200 bg-white px-3 py-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            aria-label="Undo"
            title="Undo (Ctrl/Cmd+Z)"
          >
            <Undo2 size={16} />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            className="rounded-full border border-slate-200 bg-white px-3 py-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            aria-label="Redo"
            title="Redo (Ctrl/Cmd+Shift+Z)"
          >
            <Redo2 size={16} />
          </button>
          <button className="text-sm font-semibold text-slate-500 px-4">
            {lastSavedAt ? `Saved ${lastSavedAt}` : lastPublishedSlug ? `Published: /${lastPublishedSlug}` : "Draft Saved"}
          </button>
          <button
            onClick={openPublishModal}
            disabled={isPublishing}
            className="bg-slate-900 text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-black transition shadow-lg shadow-slate-200 disabled:opacity-50"
          >
            {isPublishing ? "Publishing..." : "Publish"}
          </button>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar onAddSection={addSection} onApplyTheme={applyTheme} />
        

        <main className="flex-1 overflow-y-auto bg-slate-100 p-12 transition-all duration-500 flex justify-center">
          <div className={`bg-white shadow-2xl transition-all duration-500 overflow-y-auto ${viewMode === "mobile" ? "w-[375px] rounded-[40px] border-[8px] border-slate-900 h-[812px]" : "w-full max-w-5xl rounded-xl min-h-screen"}`}>
            {sections.map((s) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`group relative cursor-pointer ${
                  selectedId === s.id ? "ring-2 ring-indigo-500 ring-inset shadow-[0_0_0_4px_rgba(99,102,241,0.18)] animate-pulse" : ""
                }`}
              >
                <div className="absolute right-3 top-3 z-20 hidden items-center gap-2 group-hover:flex">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveSection(s.id, "up");
                    }}
                    className="rounded-md border bg-white p-1 text-slate-600 shadow-sm"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveSection(s.id, "down");
                    }}
                    className="rounded-md border bg-white p-1 text-slate-600 shadow-sm"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>

                {s.type === "NAVBAR" && (
                  <Navbar content={s.content} styles={{ ...DEFAULT_STYLES, ...s.styles }} onUpdate={(c: Section["content"]) => updateSectionContent(s.id, c)} />
                )}
                {s.type === "HERO" && (
                  <Hero content={s.content} styles={{ ...DEFAULT_STYLES, ...s.styles }} onUpdate={(c: Section["content"]) => updateSectionContent(s.id, c)} />
                )}
                {s.type === "PROJECTS" && (
                  <ProjectGrid
                    content={s.content}
                    styles={{ ...DEFAULT_STYLES, ...s.styles }}
                    onUpdate={(c: Section["content"]) => updateSectionContent(s.id, c)}
                  />
                )}
                {s.type === "EXPERIENCE" && (
                  <Experience content={s.content} styles={{ ...DEFAULT_STYLES, ...s.styles }} onUpdate={(c: Section["content"]) => updateSectionContent(s.id, c)} />
                )}
                {s.type === "CONTACT" && (
                  <Contact content={s.content} styles={{ ...DEFAULT_STYLES, ...s.styles }} onUpdate={(c: Section["content"]) => updateSectionContent(s.id, c)} />
                )}
              </motion.div>
            ))}
            {sections.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center p-20 text-slate-400">
                <p className="text-xl font-medium">Your canvas is ready.</p>
                <p className="text-sm">Click a component on the left to begin.</p>
              </div>
            )}
          </div>
        </main>

        <Inspector
          selectedSection={sections.find((section) => section.id === selectedId) ?? null}
          onChangeBackground={(id, value) => updateSectionStyle(id, "backgroundColor", value)}
          onChangeText={(id, value) => updateSectionStyle(id, "textColor", value)}
          onChangeFontSize={(id, value) => updateExtendedStyle(id, "fontSize", value)}
          onChangeLineHeight={(id, value) => updateExtendedStyle(id, "lineHeight", value)}
          onChangeBackgroundDesign={(id, value) =>
            updateExtendedStyle(id, "backgroundDesign", value as BackgroundDesignVariant)
          }
          onChangePadding={(id, value) => updateExtendedStyle(id, "paddingY", value)}
          onToggleCardRadius={(id) => {
            const section = sections.find((entry) => entry.id === id);
            if (!section) return;
            updateExtendedStyle(id, "cardRounded", !section.styles.cardRounded);
          }}
          onChangeFont={(id, value) => updateExtendedStyle(id, "fontFamily", value)}
          onAddProject={addProject}
          onRemoveProject={removeProject}
          onUpdateProjectImage={updateProjectImage}
          onDuplicate={duplicateSection}
          onResetStyles={resetSectionStyles}
          onAutoFixContrast={autoFixContrast}
          onDelete={deleteSection}
        />
      </div>

      <AnimatePresence>
        {isHistoryOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h4 className="text-xl font-bold text-slate-900">History & Autosaves</h4>
                  <p className="text-sm text-slate-500">Undo stack and timestamped versions.</p>
                </div>
                <button
                  onClick={() => setIsHistoryOpen(false)}
                  className="rounded-lg border bg-white px-3 py-2 text-sm font-semibold text-slate-700"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border p-4">
                  <h5 className="mb-2 text-sm font-bold text-slate-800">Undo/Redo Status</h5>
                  <p className="text-sm text-slate-600">Undo steps: {history.length}</p>
                  <p className="text-sm text-slate-600">Redo steps: {future.length}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={undo}
                      disabled={history.length === 0}
                      className="rounded-md border bg-white px-3 py-2 text-xs font-semibold disabled:opacity-40"
                    >
                      Undo
                    </button>
                    <button
                      onClick={redo}
                      disabled={future.length === 0}
                      className="rounded-md border bg-white px-3 py-2 text-xs font-semibold disabled:opacity-40"
                    >
                      Redo
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h5 className="text-sm font-bold text-slate-800">Autosaved Versions</h5>
                    <button
                      onClick={clearVersions}
                      className="rounded-md border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-600"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {versions.length === 0 && (
                      <p className="text-xs text-slate-500">No versions yet. Start editing to create snapshots.</p>
                    )}
                    {versions.map((version) => (
                      <button
                        key={version.id}
                        onClick={() => restoreVersion(version)}
                        className="w-full rounded-lg border bg-slate-50 p-2 text-left transition hover:bg-slate-100"
                      >
                        <p className="text-xs font-semibold text-slate-800">
                          {new Date(version.savedAt).toLocaleString()}
                        </p>
                        <p className="text-xs text-slate-500">{version.sections.length} sections</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {isPublishModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <h4 className="text-xl font-bold text-slate-900">Publish Portfolio</h4>
              <p className="mt-1 text-sm text-slate-500">Choose your public URL slug.</p>
              <input
                value={slugInput}
                onChange={(event) => setSlugInput(event.target.value)}
                placeholder="john-doe"
                className="mt-4 w-full rounded-lg border bg-white px-3 py-2 text-sm"
              />
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIsPublishModalOpen(false)}
                  className="rounded-lg border bg-white px-3 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={publishPortfolio}
                  disabled={isPublishing}
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {isPublishing ? "Publishing..." : "Publish"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {publishedUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Check size={20} />
              </div>
              <h4 className="text-xl font-bold text-slate-900">Portfolio Published</h4>
              <p className="mt-1 text-sm text-slate-500">Your live URL is ready to share.</p>
              <div className="mt-4 rounded-lg border bg-slate-50 p-3 text-sm text-slate-700">{publishedUrl}</div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(publishedUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1200);
                    toast.success("Link copied");
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm font-semibold"
                >
                  <Copy size={14} />
                  {copied ? "Copied" : "Copy Link"}
                </button>
                <button
                  onClick={() => setPublishedUrl(null)}
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}