import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#08090B",
        ink: {
          950: "#0E1014",
          900: "#121418",
          850: "#16191E",
          800: "#1E222A",
          700: "#3C4149",
        },
        mist: {
          50: "#F2F3F5",
          200: "#DFE2E7",
          400: "#C3C8D0",
        },
        royal: {
          500: "#2F55E8",
          600: "#1F3FC0",
        },
        skysoft: "#8FA8FF",
      },
      fontFamily: {
        sans: [
          "var(--font-geist)",
          "var(--font-inter)",
          "var(--font-bengali)",
          "var(--font-devanagari)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        bn: [
          "var(--font-bengali)",
          "var(--font-inter)",
          "system-ui",
          "sans-serif",
        ],
        hi: [
          "var(--font-devanagari)",
          "var(--font-inter)",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
