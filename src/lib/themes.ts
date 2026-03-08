export interface ResumeTheme {
  id: string;
  name: string;
  colors: {
    primary: string;
    primaryLight: string;
    accent: string;
    text: string;
    subtext: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  layout: {
    headerAlignment: "center" | "left";
    sectionStyle:
      | "underline"
      | "background"
      | "left-accent"
      | "double-line"
      | "simple";
    contactSeparator: "dot" | "pipe" | "space";
    pageAccent: "none" | "top-bar" | "left-bar" | "top-bottom-bar";
  };
}

export const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=DM+Serif+Display&family=IBM+Plex+Sans:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Lato:wght@400;700&family=Libre+Baskerville:wght@400;700&family=Merriweather:wght@400;700&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700&family=Open+Sans:wght@400;600&family=Playfair+Display:wght@400;700&family=Raleway:wght@400;600;700&family=Source+Sans+3:wght@400;600;700&display=swap";

export const themes: ResumeTheme[] = [
  {
    id: "executive-navy",
    name: "Executive Navy",
    colors: {
      primary: "#1a365d",
      primaryLight: "#ebf0f7",
      accent: "#c9a96e",
      text: "#1a202c",
      subtext: "#4a5568",
    },
    fonts: {
      heading: "'Playfair Display', Georgia, serif",
      body: "'Source Sans 3', 'Segoe UI', sans-serif",
    },
    layout: {
      headerAlignment: "center",
      sectionStyle: "underline",
      contactSeparator: "dot",
      pageAccent: "top-bar",
    },
  },
  {
    id: "modern-teal",
    name: "Modern Teal",
    colors: {
      primary: "#0d9488",
      primaryLight: "#e6f7f5",
      accent: "#0d9488",
      text: "#1e293b",
      subtext: "#64748b",
    },
    fonts: {
      heading: "'Raleway', 'Segoe UI', sans-serif",
      body: "'Open Sans', Arial, sans-serif",
    },
    layout: {
      headerAlignment: "left",
      sectionStyle: "left-accent",
      contactSeparator: "pipe",
      pageAccent: "left-bar",
    },
  },
  {
    id: "classic-burgundy",
    name: "Classic Burgundy",
    colors: {
      primary: "#881337",
      primaryLight: "#fbe8ef",
      accent: "#881337",
      text: "#1c1917",
      subtext: "#57534e",
    },
    fonts: {
      heading: "'Merriweather', Georgia, serif",
      body: "'Lato', Arial, sans-serif",
    },
    layout: {
      headerAlignment: "center",
      sectionStyle: "double-line",
      contactSeparator: "dot",
      pageAccent: "top-bottom-bar",
    },
  },
  {
    id: "tech-blue",
    name: "Tech Blue",
    colors: {
      primary: "#2563eb",
      primaryLight: "#eff4ff",
      accent: "#3b82f6",
      text: "#111827",
      subtext: "#6b7280",
    },
    fonts: {
      heading: "'Inter', 'Segoe UI', sans-serif",
      body: "'IBM Plex Sans', Arial, sans-serif",
    },
    layout: {
      headerAlignment: "left",
      sectionStyle: "background",
      contactSeparator: "pipe",
      pageAccent: "none",
    },
  },
  {
    id: "emerald-professional",
    name: "Emerald Professional",
    colors: {
      primary: "#065f46",
      primaryLight: "#e7f5f0",
      accent: "#059669",
      text: "#1f2937",
      subtext: "#6b7280",
    },
    fonts: {
      heading: "'Libre Baskerville', Georgia, serif",
      body: "'Nunito Sans', Arial, sans-serif",
    },
    layout: {
      headerAlignment: "center",
      sectionStyle: "underline",
      contactSeparator: "space",
      pageAccent: "top-bar",
    },
  },
  {
    id: "minimal-charcoal",
    name: "Minimal Charcoal",
    colors: {
      primary: "#18181b",
      primaryLight: "#f4f4f5",
      accent: "#3f3f46",
      text: "#18181b",
      subtext: "#71717a",
    },
    fonts: {
      heading: "'DM Serif Display', Georgia, serif",
      body: "'DM Sans', Arial, sans-serif",
    },
    layout: {
      headerAlignment: "center",
      sectionStyle: "simple",
      contactSeparator: "pipe",
      pageAccent: "none",
    },
  },
];

export function getRandomTheme(): ResumeTheme {
  return themes[Math.floor(Math.random() * themes.length)];
}

export function getThemeById(id: string): ResumeTheme {
  return themes.find((t) => t.id === id) || themes[0];
}

export function getSeparatorChar(sep: ResumeTheme["layout"]["contactSeparator"]): string {
  switch (sep) {
    case "dot":
      return "•";
    case "pipe":
      return "|";
    case "space":
      return "";
  }
}

export function getPageAccentStyles(
  accent: ResumeTheme["layout"]["pageAccent"],
  color: string
): React.CSSProperties {
  switch (accent) {
    case "top-bar":
      return { borderTop: `4px solid ${color}` };
    case "left-bar":
      return { borderLeft: `4px solid ${color}` };
    case "top-bottom-bar":
      return {
        borderTop: `4px solid ${color}`,
        borderBottom: `4px solid ${color}`,
      };
    default:
      return {};
  }
}

export function getSectionTitleStyles(
  style: ResumeTheme["layout"]["sectionStyle"],
  theme: ResumeTheme
): React.CSSProperties {
  const base: React.CSSProperties = {
    fontFamily: theme.fonts.heading,
    fontSize: "11.5pt",
    fontWeight: 700,
    color: theme.colors.primary,
    textTransform: "uppercase",
    letterSpacing: "1.5px",
    marginTop: "14pt",
    marginBottom: "8pt",
    paddingBottom: "3pt",
  };

  switch (style) {
    case "underline":
      return { ...base, borderBottom: `2px solid ${theme.colors.primary}` };
    case "background":
      return {
        ...base,
        backgroundColor: theme.colors.primaryLight,
        padding: "5pt 10pt",
        borderRadius: "2pt",
        borderBottom: "none",
      };
    case "left-accent":
      return {
        ...base,
        borderLeft: `3px solid ${theme.colors.primary}`,
        paddingLeft: "10pt",
        borderBottom: "none",
      };
    case "double-line":
      return {
        ...base,
        borderTop: `2px solid ${theme.colors.primary}`,
        borderBottom: `2px solid ${theme.colors.primary}`,
        paddingTop: "3pt",
        paddingBottom: "3pt",
      };
    case "simple":
      return {
        ...base,
        borderBottom: `1px solid ${theme.colors.subtext}`,
      };
  }
}
