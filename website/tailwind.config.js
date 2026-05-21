/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#14161B",
          2: "#3A3F49",
        },
        muted: "#797E88",
        line: {
          DEFAULT: "#E2E1DB",
          2: "#CECCC3",
        },
        paper: {
          DEFAULT: "#F4F3EE",
          2: "#EAE8E0",
        },
        white: "#FCFBF8",
        accent: {
          DEFAULT: "#2A4DFF",
          ink: "#1834C4",
        },
      },
      fontFamily: {
        display: ['"Archivo Variable"', '"Archivo"', "system-ui", "sans-serif"],
        sans: ['"Archivo Variable"', '"Archivo"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      letterSpacing: {
        display: "-0.025em",
        tag: "0.18em",
      },
      lineHeight: {
        display: "0.94",
      },
      maxWidth: {
        shell: "1240px",
      },
      screens: {
        // Spec breakpoints ~560px and ~980px
        sm: "560px",
        lg: "980px",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        ticker: "ticker 40s linear infinite",
      },
    },
  },
  plugins: [],
};
