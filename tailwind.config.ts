import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        pine: {
          50: "#EDF3EC",
          100: "#DCE7DC",
          700: "#2A5038",
          800: "#1F3D2B",
          900: "#163022",
          950: "#10231A",
        },
        paper: {
          DEFAULT: "#F6F1E6",
          light: "#FBF8F0",
          deep: "#EFE7D4",
          3: "#E4D9C2",
        },
        terra: {
          100: "#F3DFD2",
          600: "#B34E22",
          700: "#9C431D",
        },
        gold: {
          100: "#F6EAD2",
          400: "#E7BC63",
          500: "#D9A441",
          700: "#8A6414",
        },
        haze: {
          500: "#4A7396",
          600: "#3D6485",
          700: "#33566F",
        },
        moss: {
          500: "#7C8B6F",
          600: "#5F7050",
        },
        ink: {
          DEFAULT: "#20261F",
          soft: "#4A5244",
        },
        wa: {
          500: "#25D366",
          600: "#1FAF54",
        },
        /* Girivah Command Centre tokens */
        basalt: {
          DEFAULT: "#191C24",
          active: "#2E414C",
        },
        limestone: "#E9E3D8",
        mineral: {
          DEFAULT: "#82AFC4",
          dark: "#5A8BA3",
          soft: "#EEF5F8",
        },
        oxidised: {
          DEFAULT: "#B94E35",
          soft: "#FAEEEB",
        },
        canvas: "#F5F5F2",
        surface: "#FFFFFF",
        line: "#E4E6E3",
        muted: "#69717D",
        ok: {
          DEFAULT: "#35745F",
          soft: "#EAF3EF",
        },
        warn: {
          DEFAULT: "#A96325",
          soft: "#FBF3EA",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "var(--font-tiro)", "serif"],
        hindi: ["var(--font-tiro)", "serif"],
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      maxWidth: {
        site: "1152px",
      },
      borderRadius: {
        control: "8px",
        card: "12px",
        sheet: "20px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(32, 38, 31, 0.06), 0 1px 2px rgba(32, 38, 31, 0.04)",
        lift: "0 8px 24px -4px rgba(32, 38, 31, 0.10), 0 2px 6px -1px rgba(32, 38, 31, 0.06)",
        deep: "0 20px 44px -8px rgba(16, 35, 26, 0.22), 0 8px 16px -4px rgba(16, 35, 26, 0.10)",
      },
      transitionDuration: {
        fast: "140ms",
        normal: "240ms",
        panel: "320ms",
        reveal: "700ms",
      },
      transitionTimingFunction: {
        enter: "cubic-bezier(0.22, 0.8, 0.3, 1)",
        exit: "ease-in",
      },
    },
  },
  plugins: [],
};

export default config;
