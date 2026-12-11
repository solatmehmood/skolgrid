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
        gold: "var(--gold)",
        focus: "var(--focus-ring)",
        sidebar: {
          DEFAULT: "var(--shell-sidebar-bg)",
          border: "var(--shell-sidebar-border)",
          pill: "var(--shell-sidebar-pill)",
          crest: "var(--shell-sidebar-crest)",
          text: "var(--shell-sidebar-text)",
          link: "var(--shell-sidebar-link)",
          muted: "var(--shell-sidebar-muted)",
          label: "var(--shell-sidebar-label)",
          icon: "var(--shell-sidebar-icon)",
          hover: "var(--shell-sidebar-hover)",
          active: "var(--shell-sidebar-active)",
          bar: "var(--shell-sidebar-active-bar)",
          foot: "var(--shell-sidebar-foot)",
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
