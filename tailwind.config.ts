import type { Config } from "tailwindcss";

// Design tokens live here and in docs/DESIGN_SYSTEM.md.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#17212B", soft: "#4A5663", faint: "#6B7785" },
        paper: "#EEF1F3",
        surface: "#FFFFFF",
        line: "#D5DBE0",
        brand: { DEFAULT: "#0E4B5A", strong: "#093843", tint: "#DDEBEE" },
        signal: { DEFAULT: "#B7791F", tint: "#F6EAD2" },
        danger: { DEFAULT: "#B42318", tint: "#FBE3E0" },
        ok: { DEFAULT: "#1F7A4D", tint: "#DDF1E6" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: { control: "6px", panel: "10px" },
    },
  },
  plugins: [],
};
export default config;
