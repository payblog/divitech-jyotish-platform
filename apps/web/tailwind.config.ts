import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#08090B",
        charcoal: "#0F1115",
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
        gold: {
          300: "#F5E6C8",
          400: "#E2B17A",
          500: "#D4A373",
          600: "#C89D7C",
        },
        sand: {
          100: "#F9F8F5",
          200: "#F0ECE1",
          300: "#E5E0D2",
          400: "#C7BFAC",
        },
        terracotta: {
          400: "#FF8A48",
          500: "#E87A38",
          600: "#D96A27",
        },
        royal: {
          500: "#2F55E8",
          600: "#1F3FC0",
        },
        skysoft: "#8FA8FF",
      },
      fontFamily: {
        serif: [
          "Plus Jakarta Sans",
          "var(--font-geist)",
          "var(--font-inter)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        display: [
          "Plus Jakarta Sans",
          "var(--font-geist)",
          "var(--font-inter)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        sans: [
          "Plus Jakarta Sans",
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
