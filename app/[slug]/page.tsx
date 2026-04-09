import Hero from "@/components/sections/Hero";
import Navbar from "@/components/sections/Navbar";
import ProjectGrid from "@/components/sections/ProjectGrid";
import Experience from "@/components/sections/Experience";
import Contact from "@/components/sections/Contact";
import { supabase } from "@/lib/supabase";
import { Section } from "@/types";
import Link from "next/link";

interface PublicPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PublicPage({ params }: PublicPageProps) {
  const { slug } = await params;

  const { data: portfolio, error } = await supabase
    .from("portfolios")
    .select("config")
    .eq("slug", slug)
    .single();

  if (error || !portfolio) {
    return <div className="p-20 text-center text-slate-500">Portfolio not found.</div>;
  }

  const config = (portfolio.config ?? []) as Section[];

  return (
    <main className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto mb-4 flex w-full max-w-5xl justify-start">
        <Link
          href="/"
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          Home
        </Link>
      </div>
      <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-xl bg-white shadow-2xl">
        {config.map((section) => (
          <div key={section.id}>
            {section.type === "NAVBAR" && (
              <Navbar content={section.content} styles={{ paddingY: 32, fontFamily: "sans", fontSize: 16, lineHeight: 1.6, cardRounded: true, backgroundDesign: "none", ...section.styles }} isEditable={false} />
            )}
            {section.type === "HERO" && (
              <Hero content={section.content} styles={{ paddingY: 72, fontFamily: "sans", fontSize: 16, lineHeight: 1.6, cardRounded: true, backgroundDesign: "none", ...section.styles }} isEditable={false} />
            )}
            {section.type === "PROJECTS" && (
              <ProjectGrid content={section.content} styles={{ paddingY: 72, fontFamily: "sans", fontSize: 16, lineHeight: 1.6, cardRounded: true, backgroundDesign: "none", ...section.styles }} isEditable={false} />
            )}
            {section.type === "EXPERIENCE" && (
              <Experience content={section.content} styles={{ paddingY: 72, fontFamily: "sans", fontSize: 16, lineHeight: 1.6, cardRounded: true, backgroundDesign: "none", ...section.styles }} isEditable={false} />
            )}
            {section.type === "CONTACT" && (
              <Contact content={section.content} styles={{ paddingY: 72, fontFamily: "sans", fontSize: 16, lineHeight: 1.6, cardRounded: true, backgroundDesign: "none", ...section.styles }} isEditable={false} />
            )}
          </div>
        ))}
      </div>
    </main>
  );
}