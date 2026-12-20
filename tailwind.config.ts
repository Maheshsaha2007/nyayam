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
        teal: {
          50: "#F0F9F9",
          100: "#D5EFEF",
          500: "#1A8A8F",
          600: "#0F6E74",
          700: "#0B5A5F",
          800: "#08454A",
          900: "#05343A",
        },
        graphite: {
          50: "#F7F8FA",
          100: "#EEF0F3",
          200: "#DDE1E7",
          300: "#C3C9D2",
          500: "#6B7482",
          700: "#343B47",
          900: "#14181F",
        },
        gold: {
          500: "#B8892B",
          600: "#9A7222",
        },
        status: {
          success: "#1E7B4F",
          warning: "#B45309",
          error: "#B42318",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-source-serif)", "Georgia", "serif"],
        logo: ["var(--font-merriweather)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
