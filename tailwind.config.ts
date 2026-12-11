import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          light: "#F8F6F0",
          dark: "#0F1117",
        },
        surface: {
          light: "#FFFFFF",
          dark: "#1A1D27",
        },
        surfaceElevated: {
          light: "#F1EEE7",
          dark: "#242836",
        },
        brand: {
          coral: "#FF5A36",
          indigo: "#2E5BFF",
          amber: "#F59E0B",
          emerald: "#10B981",
          purple: "#8B5CF6",
        },
      },
      boxShadow: {
        tactile: "0 4px 0 0 rgba(0, 0, 0, 0.15)",
        tactileLg: "0 6px 0 0 rgba(0, 0, 0, 0.18)",
        tactileDark: "0 4px 0 0 rgba(0, 0, 0, 0.4)",
        tactileLgDark: "0 6px 0 0 rgba(0, 0, 0, 0.5)",
      },
      borderRadius: {
        "3xl": "1.75rem",
        "4xl": "2.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
