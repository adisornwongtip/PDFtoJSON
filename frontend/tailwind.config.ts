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
        background: "var(--bg-primary)",
        foreground: "var(--text-primary)",
        card: {
          DEFAULT: "var(--bg-card)",
          hover: "var(--bg-card-hover)",
        },
        accent: {
          primary: "var(--accent-primary)",
          "primary-light": "var(--accent-primary-light)",
          secondary: "var(--accent-secondary)",
          green: "var(--accent-green)",
          orange: "var(--accent-orange)",
          red: "var(--accent-red)",
          pink: "var(--accent-pink)",
        },
        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
        },
      },
      backgroundImage: {
        "gradient-primary": "var(--gradient-primary)",
        "gradient-accent": "var(--gradient-accent)",
        "gradient-warm": "var(--gradient-warm)",
        "gradient-danger": "var(--gradient-danger)",
      },
      boxShadow: {
        glow: "var(--shadow-glow)",
        card: "0 4px 20px rgba(0, 0, 0, 0.4)",
        "card-hover": "0 8px 30px rgba(108, 92, 231, 0.25)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
export default config;
