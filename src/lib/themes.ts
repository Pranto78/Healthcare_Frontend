export type ColorName = "bg" | "surface" | "text" | "muted" | "silver" | "accent";
export type Colors = Record<ColorName, string>;

export const PRESETS: Record<string, { label: string; colors: Colors }> = {
  "fresh-green": {
    label: "Fresh Green",
    colors: { bg: "#f4f7f5", surface: "#ffffff", text: "#17211d", muted: "#5d6a64", silver: "#3c4944", accent: "#17805b" },
  },
  "black-silver": {
    label: "Black and Silver",
    colors: { bg: "#0b0c0f", surface: "#14161b", text: "#eceef2", muted: "#a7adb8", silver: "#c8cdd7", accent: "#e3b94f" },
  },
  "gold-silver": {
    label: "Gold and Silver",
    colors: { bg: "#f5f4f0", surface: "#ffffff", text: "#1d1c18", muted: "#66635a", silver: "#4f4c44", accent: "#86650f" },
  },
};

export const COLOR_LABELS: Record<ColorName, string> = {
  bg: "Page background",
  surface: "Cards and menu",
  text: "Main text",
  muted: "Secondary text",
  silver: "Icons and labels",
  accent: "Buttons and active items",
};

export const colorsOf = (preset: string, changes: Partial<Colors>): Colors => ({
  ...(PRESETS[preset] ?? PRESETS["fresh-green"]).colors,
  ...changes,
});

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast, from 1 (invisible) to 21. Normal text needs 4.5. */
export function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

const WHITE = "#ffffff";
const INK = "#14130f";

/** The CSS variables of a theme. Lines and tints follow from its six colours. */
export function cssVariables(colors: Colors): Record<string, string> {
  const dark = luminance(colors.bg) < 0.2;
  const mix = (color: string, share: number, base: string) =>
    `color-mix(in srgb, ${color} ${share}%, ${base})`;
  return {
    colorScheme: dark ? "dark" : "light",
    "--bg": colors.bg,
    "--surface": colors.surface,
    "--text": colors.text,
    "--muted": colors.muted,
    "--silver": colors.silver,
    "--accent": colors.accent,
    "--accent-hover": mix(colors.accent, 88, colors.text),
    "--accent-soft": mix(colors.accent, 11, colors.surface),
    "--on-accent": contrast(colors.accent, WHITE) >= 4.5 ? WHITE : INK,
    "--border": mix(colors.text, 11, colors.surface),
    "--border-strong": mix(colors.text, 26, colors.surface),
    "--danger": dark ? "#f3a19b" : "#b3261e",
    "--danger-surface": mix(dark ? "#e25c54" : "#b3261e", dark ? 14 : 8, colors.surface),
  };
}
