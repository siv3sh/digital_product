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
        ink: "#1B2A41",
        paper: "#FAF6EF",
        gold: "#725B38",
        charcoal: "#2B2B2B",
        rose: "#6C5A58",
        sage: "#525C53",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "ui-monospace", "monospace"],
      },
      spacing: {
        ledger: "2.75rem",
      },
      borderColor: {
        ledger: "#1B2A41",
      },
      animation: {
        "ink-settle": "inkSettle 0.6s ease-out",
      },
      keyframes: {
        inkSettle: {
          "0%": { opacity: "0.4", transform: "translateY(-2px)" },
          "50%": { opacity: "1", transform: "translateY(1px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
