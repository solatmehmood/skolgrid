import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "var(--navy)",
          2: "var(--navy-2)",
          3: "var(--navy-3)",
          soft: "var(--navy-soft)",
        },
        brand: {
          DEFAULT: "var(--blue)",
          hover: "var(--blue-h)",
          soft: "var(--blue-soft)",
          line: "var(--blue-line)",
        },
        surface: "var(--surface)",
        canvas: "var(--bg)",
        fill: {
          DEFAULT: "var(--fill)",
          2: "var(--fill-2)",
        },
        line: {
          DEFAULT: "var(--border)",
          2: "var(--border-2)",
        },
        ink: {
          DEFAULT: "var(--text)",
          2: "var(--text-2)",
          muted: "var(--muted)",
        },
      },
      fontFamily: {
        display: ["var(--display)"],
        sans: ["var(--font)"],
        mono: ["var(--mono)"],
      },
      borderRadius: {
        sg: "var(--radius)",
        "sg-sm": "var(--r-sm)",
      },
      boxShadow: {
        "sg-xs": "var(--shadow-xs)",
        "sg-sm": "var(--shadow-sm)",
        "sg-md": "var(--shadow-md)",
        "sg-lg": "var(--shadow-lg)",
      },
    },
  },
  plugins: [],
};

export default config;
