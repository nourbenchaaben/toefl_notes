import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#0b0a12",
        sidebar: "#100e1a",
        surface: "#151320",
        "surface-2": "#1b182a",
        "surface-3": "#221e34",
        line: "#2a2640",
        "line-soft": "#211e33",
        ink: "#f5f3ff",
        muted: "#a5a0c0",
        subtle: "#6f6a8c",
        accent: {
          DEFAULT: "#8b5cf6",
          light: "#a78bfa",
          dark: "#7c3aed",
          soft: "rgba(139, 92, 246, 0.14)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 8px 30px -12px rgba(0, 0, 0, 0.55)",
        glow: "0 0 0 1px rgba(139, 92, 246, 0.45), 0 12px 32px -10px rgba(139, 92, 246, 0.35)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "modal-in": {
          "0%": { opacity: "0", transform: "translateY(10px) scale(0.97)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "card-flip": {
          "0%": { opacity: "0", transform: "rotateY(-12deg) scale(0.985)" },
          "100%": { opacity: "1", transform: "rotateY(0deg) scale(1)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.25s ease-out both",
        "modal-in": "modal-in 0.2s cubic-bezier(0.16, 1, 0.3, 1) both",
        "card-flip": "card-flip 0.28s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
