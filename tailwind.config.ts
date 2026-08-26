import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        indigo: "rgb(var(--indigo) / <alpha-value>)",
        leaf: "rgb(var(--leaf) / <alpha-value>)",
        marigold: "rgb(var(--marigold) / <alpha-value>)",
        amber: "rgb(var(--amber) / <alpha-value>)",
        berry: "rgb(var(--berry) / <alpha-value>)",
      },
      boxShadow: {
        card: "0 1px 2px rgb(27 39 64 / 0.05), 0 4px 14px rgb(27 39 64 / 0.06)",
        pop: "0 8px 30px rgb(27 39 64 / 0.16)",
      },
      maxWidth: {
        phone: "28rem",
      },
      zIndex: {
        overlay: "60",
      },
      keyframes: {
        riseIn: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-5px)" },
          "40%, 80%": { transform: "translateX(5px)" },
        },
      },
      animation: {
        riseIn: "riseIn .18s ease-out both",
        shake: "shake .4s ease-in-out both",
      },
    },
  },
  plugins: [],
};
export default config;
