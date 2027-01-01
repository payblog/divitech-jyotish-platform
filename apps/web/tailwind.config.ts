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
      boxShadow: {
        glow: "0 0 0 1px rgba(143, 168, 255, 0.25), 0 12px 32px rgba(47, 85, 232, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
