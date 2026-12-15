/** Thèmes disponibles (CR4-I2). Les variables CSS sont définies dans globals.css. */
export const THEMES = [
  {
    id: "foret",
    name: "Forêt",
    description: "Thème officiel : vert forêt et ivoire, accents terracotta.",
    swatch: ["#173f32", "#f7f3ea", "#b96545", "#b69a60"],
  },
  {
    id: "terracotta",
    name: "Terracotta",
    description: "Ambiance chaleureuse : terracotta en couleur principale, accents vert forêt.",
    swatch: ["#b96545", "#f7f3ea", "#173f32", "#d9c5a2"],
  },
  {
    id: "nuit",
    name: "Nuit de Ziguinchor",
    description: "Thème sombre élégant : fond vert profond, textes ivoire, détails or.",
    swatch: ["#11271f", "#173f32", "#f7f3ea", "#b69a60"],
  },
] as const;

export const THEME_IDS: string[] = THEMES.map((t) => t.id);
