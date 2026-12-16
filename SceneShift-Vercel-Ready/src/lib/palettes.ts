export interface PaperColor {
  name: string;
  hex: string;
}

/** Named like a seamless-paper backdrop catalog from a photo studio. */
export const PAPER_COLORS: PaperColor[] = [
  { name: "Super White", hex: "#f4f2ec" },
  { name: "Bone", hex: "#e3dbc9" },
  { name: "Butter", hex: "#f2b441" },
  { name: "Tangerine", hex: "#ff7a3d" },
  { name: "Fashion Red", hex: "#d6382e" },
  { name: "Blush", hex: "#e8a0a8" },
  { name: "Orchid", hex: "#9a6bd0" },
  { name: "Midnight", hex: "#1b2a52" },
  { name: "Cobalt", hex: "#1c63c4" },
  { name: "Chroma Blue", hex: "#0b5fd7" },
  { name: "Lagoon", hex: "#1fa99a" },
  { name: "Chroma Green", hex: "#00b14f" },
  { name: "Forest", hex: "#2e5339" },
  { name: "Terracotta", hex: "#c4643b" },
  { name: "Smoke", hex: "#b7bcc4" },
  { name: "Slate", hex: "#7c8591" },
  { name: "Graphite", hex: "#3a404b" },
  { name: "Studio Black", hex: "#17191d" },
];

export interface GradientPreset {
  name: string;
  from: string;
  to: string;
}

export const GRADIENTS: GradientPreset[] = [
  { name: "Golden Hour", from: "#ffc46b", to: "#ff5e3a" },
  { name: "Peach Paper", from: "#ffe9d6", to: "#f0a176" },
  { name: "Aqua Studio", from: "#e9f8f3", to: "#54c6b2" },
  { name: "Cobalt Fade", from: "#5aa7ff", to: "#123c7a" },
  { name: "Dusk", from: "#41527e", to: "#b4657a" },
  { name: "Noir Velvet", from: "#43464f", to: "#101116" },
];

/** Relative luminance check to pick readable foreground on a swatch. */
export function isLightHex(hex: string): boolean {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
}
