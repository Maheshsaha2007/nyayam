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
        parchment: {
          50: "#FDFBF7",
          100: "#FAF7F2",
          200: "#F3EDE2",
          300: "#E6DDD0",
          400: "#CFC3B2",
        },
        navy: {
          700: "#243B5E",
          800: "#1B2E4B",
          900: "#14243E",
          950: "#0D1729",
        },
        saffron: {
          50: "#FDF5EC",
          100: "#FAE6CE",
          500: "#C8641A",
          600: "#AD5211",
          700: "#8B3F0B",
        },
        maroon: {
          50: "#FBF1F2",
          100: "#F4DDE0",
          700: "#7A1F28",
          800: "#63171F",
          900: "#4D1117",
        },
        ink: {
          900: "#1A1D23",
          700: "#373D47",
          500: "#5C6370",
          400: "#7C8391",
        },
      },
      fontFamily: {
        serif: ["var(--font-merriweather)", "Georgia", "serif"],
        sans: ["var(--font-noto-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
