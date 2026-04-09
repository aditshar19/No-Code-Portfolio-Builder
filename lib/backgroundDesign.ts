import { BackgroundDesignVariant } from "@/types";

const toRgba = (hex: string, alpha: number) => {
  const value = hex.replace("#", "");
  const normalized = value.length === 3 ? value.split("").map((char) => `${char}${char}`).join("") : value;
  const int = Number.parseInt(normalized, 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const getBackgroundDesignStyles = (design: BackgroundDesignVariant, textColor: string) => {
  const accentStrong = toRgba(textColor, 0.14);
  const accentSoft = toRgba(textColor, 0.08);

  if (design === "grid") {
    return {
      backgroundImage: `linear-gradient(${accentSoft} 1px, transparent 1px), linear-gradient(90deg, ${accentSoft} 1px, transparent 1px)`,
      backgroundSize: "26px 26px",
    };
  }

  if (design === "dots") {
    return {
      backgroundImage: `radial-gradient(${accentStrong} 1.4px, transparent 1.4px)`,
      backgroundSize: "18px 18px",
    };
  }

  if (design === "diagonal") {
    return {
      backgroundImage: `repeating-linear-gradient(135deg, ${accentSoft}, ${accentSoft} 8px, transparent 8px, transparent 16px)`,
      backgroundSize: "100% 100%",
    };
  }

  if (design === "radial") {
    return {
      backgroundImage: `radial-gradient(circle at 15% 20%, ${accentStrong}, transparent 35%), radial-gradient(circle at 85% 80%, ${accentSoft}, transparent 40%)`,
      backgroundSize: "100% 100%",
    };
  }

  return {
    backgroundImage: "none",
    backgroundSize: "auto",
  };
};
