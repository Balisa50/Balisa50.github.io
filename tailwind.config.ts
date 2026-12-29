import type { Config } from "tailwindcss";

/**
 * Colours are CSS variables, set per room in app/globals.css, so one component
 * can sit on any ground. Two of them carry meaning everywhere: `here` and
 * `elsewhere`.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      // Every colour is a token that the surrounding room defines (globals.css).
      colors: {
        background: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        card: "rgb(var(--surface) / <alpha-value>)",
        border: "rgb(var(--rule) / <alpha-value>)",
        rule: "rgb(var(--rule) / <alpha-value>)",
        "rule-strong": "rgb(var(--rule-2) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        text: {
          DEFAULT: "rgb(var(--text) / <alpha-value>)",
          secondary: "rgb(var(--text-2) / <alpha-value>)",
          faint: "rgb(var(--text-3) / <alpha-value>)"
        },
        here: "rgb(var(--here) / <alpha-value>)",
        red: "rgb(var(--red) / <alpha-value>)",
        "red-text": "rgb(var(--red-text) / <alpha-value>)",
        elsewhere: "rgb(var(--elsewhere) / <alpha-value>)",
        accent: { DEFAULT: "rgb(var(--here) / <alpha-value>)", soft: "rgb(var(--surface) / <alpha-value>)" },
        cyan: { DEFAULT: "rgb(var(--here) / <alpha-value>)", dark: "rgb(var(--here) / <alpha-value>)" },
        status: { live: "rgb(var(--here) / <alpha-value>)", progress: "rgb(var(--elsewhere) / <alpha-value>)", planning: "rgb(var(--text-2) / <alpha-value>)" }
      },
      fontFamily: {
        sans: ["var(--font-display)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        serif: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "Cascadia Code", "Menlo", "monospace"]
      },
      maxWidth: {
        // One measure for prose, one for the page shell. Everything aligns to
        // these two, which is most of what "properly aligned" means here.
        prose: "68ch",
        shell: "1360px"
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.4s ease-out both",
        "glow-pulse": "none",
        float: "none"
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" }
        }
      },
      borderRadius: {
        card: "20px",
        pill: "999px"
      },
      boxShadow: {
        "glow-cyan": "none",
        "glow-cyan-lg": "none",
        card: "none"
      }
    }
  },
  plugins: []
};

export default config;
