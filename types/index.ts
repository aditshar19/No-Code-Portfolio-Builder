export type SectionType = "NAVBAR" | "HERO" | "PROJECTS" | "EXPERIENCE" | "CONTACT";

export type FontFamilyVariant = "sans" | "serif" | "poppins" | "space" | "mono";
export type BackgroundDesignVariant = "none" | "grid" | "dots" | "diagonal" | "radial";

export interface ProjectItem {
  title: string;
  cat: string;
  imageUrl?: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
}

export interface Section {
  id: string;
  type: SectionType;
  content: {
    logo?: string;
    title?: string;
    subtitle?: string;
    items?: ProjectItem[];
    mode?: "experience" | "skills";
    experiences?: ExperienceItem[];
    skills?: string[];
    email?: string;
    socials?: string[];
    buttonText?: string;
  };
  styles: {
    backgroundColor: string;
    textColor: string;
    paddingY: number;
    fontFamily: FontFamilyVariant;
    fontSize: number;
    lineHeight: number;
    cardRounded: boolean;
    backgroundDesign: BackgroundDesignVariant;
  };
}