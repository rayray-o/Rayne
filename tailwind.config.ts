import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        rayne: {
          bg: "#0B0B0F",
          surface: "#16161C",
          elevated: "#20212A",
          primary: "#FFFFFF",
          secondary: "#A7A7B2",
          tertiary: "#6E6E78",
          hairline: "rgba(255, 255, 255, 0.08)",
          accent: "#FF4D57",
          accentSoft: "rgba(255, 77, 87, 0.15)",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      fontSize: {
        "rayne-display": ["32px", { lineHeight: "1.1", letterSpacing: "-0.5px", fontWeight: "700" }],
        "rayne-title": ["22px", { lineHeight: "1.15", letterSpacing: "-0.3px", fontWeight: "600" }],
        "rayne-headline": ["17px", { lineHeight: "1.2", fontWeight: "600" }],
        "rayne-body": ["15px", { lineHeight: "1.35", fontWeight: "400" }],
        "rayne-caption": ["13px", { lineHeight: "1.3", fontWeight: "500" }],
        "rayne-overline": ["12px", { lineHeight: "1.2", letterSpacing: "0.8px", fontWeight: "700" }],
      },
      borderRadius: {
        hero: "28px",
        poster: "12px",
        dock: "26px",
        sheet: "20px",
      },
      boxShadow: {
        glass: "0 6px 24px rgba(0, 0, 0, 0.35)",
        poster: "0 12px 32px rgba(0, 0, 0, 0.24)",
      },
      backdropBlur: {
        nav: "14px",
        frost: "18px",
      },
      backgroundImage: {
        "rayne-bottom-scrim": "linear-gradient(to top, rgba(11, 11, 15, 0.95), rgba(11, 11, 15, 0) 65%)",
        "rayne-hero-scrim": "linear-gradient(to top, #0B0B0F 0%, rgba(11, 11, 15, 0.72) 28%, rgba(11, 11, 15, 0.06) 70%, rgba(11, 11, 15, 0.48) 100%)",
        "rayne-glass-sheen": "linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0))",
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translate3d(0, 12px, 0)" },
          "100%": { opacity: "1", transform: "translate3d(0, 0, 0)" },
        },
        "soft-pulse": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        shimmer: "shimmer 1.5s ease-in-out infinite",
        "fade-up": "fade-up 360ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "soft-pulse": "soft-pulse 1.5s ease-in-out infinite",
      },
      transitionTimingFunction: {
        rayne: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
