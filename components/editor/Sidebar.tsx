"use client";

import { Briefcase, Grid2X2, Mail, Menu, Palette, User } from "lucide-react";
import { SectionType } from "@/types";
import { useState } from "react";

interface SidebarProps {
  onAddSection: (type: SectionType) => void;
  onApplyTheme: (theme: "dark" | "soft" | "contrast" | "ocean" | "midnight" | "sunset") => void;
}

export default function Sidebar({ onAddSection, onApplyTheme }: SidebarProps) {
  const [tab, setTab] = useState<"blocks" | "themes">("blocks");

  return (
    <aside className="h-full w-72 overflow-y-auto border-r border-white/50 bg-white/70 p-6 backdrop-blur-lg">
      <div className="mb-4 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-xs font-semibold">
        <button
          onClick={() => setTab("blocks")}
          className={`rounded-md px-3 py-2 ${tab === "blocks" ? "bg-white shadow-sm" : "text-slate-500"}`}
        >
          Sections
        </button>
        <button
          onClick={() => setTab("themes")}
          className={`rounded-md px-3 py-2 ${tab === "themes" ? "bg-white shadow-sm" : "text-slate-500"}`}
        >
          Themes
        </button>
      </div>

      {tab === "blocks" ? (
        <>
          <h3 className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Library
          </h3>
          <div className="space-y-3">
            {[
              { type: "NAVBAR" as SectionType, label: "Navbar", icon: <Menu size={16} /> },
              { type: "HERO" as SectionType, label: "Hero", icon: <User size={16} /> },
              { type: "PROJECTS" as SectionType, label: "Project Grid", icon: <Grid2X2 size={16} /> },
              { type: "EXPERIENCE" as SectionType, label: "Experience / Skills", icon: <Briefcase size={16} /> },
              { type: "CONTACT" as SectionType, label: "Contact", icon: <Mail size={16} /> },
            ].map((item) => (
              <button
                key={item.type}
                onClick={() => onAddSection(item.type)}
                className="group flex w-full items-center gap-3 rounded-xl border bg-slate-50 p-3 text-left text-sm font-medium transition hover:border-indigo-500"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded border bg-white transition group-hover:bg-indigo-600 group-hover:text-white">
                  {item.icon}
                </div>
                {item.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Global Theme
          </h3>
          <button
            onClick={() => onApplyTheme("dark")}
            className="flex w-full items-center gap-2 rounded-xl border bg-slate-900 p-3 text-sm font-medium text-white"
          >
            <Palette size={16} />
            Dark Mode
          </button>
          <button
            onClick={() => onApplyTheme("soft")}
            className="flex w-full items-center gap-2 rounded-xl border bg-orange-50 p-3 text-sm font-medium text-slate-900"
          >
            <Palette size={16} />
            Soft Clay
          </button>
          <button
            onClick={() => onApplyTheme("contrast")}
            className="flex w-full items-center gap-2 rounded-xl border bg-yellow-50 p-3 text-sm font-medium text-slate-900"
          >
            <Palette size={16} />
            High Contrast
          </button>
          <button
            onClick={() => onApplyTheme("ocean")}
            className="flex w-full items-center gap-2 rounded-xl border bg-cyan-50 p-3 text-sm font-medium text-slate-900"
          >
            <Palette size={16} />
            Ocean Breeze
          </button>
          <button
            onClick={() => onApplyTheme("midnight")}
            className="flex w-full items-center gap-2 rounded-xl border bg-indigo-950 p-3 text-sm font-medium text-indigo-50"
          >
            <Palette size={16} />
            Midnight Neon
          </button>
          <button
            onClick={() => onApplyTheme("sunset")}
            className="flex w-full items-center gap-2 rounded-xl border bg-rose-50 p-3 text-sm font-medium text-slate-900"
          >
            <Palette size={16} />
            Sunset Editorial
          </button>
        </div>
      )}
    </aside>
  );
}
