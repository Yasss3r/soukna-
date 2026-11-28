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
        brand: {
          offwhite: "#F5F3EE",
          stone: "#E9E6DF",
          stoneDark: "#D8D4CA",
          black: "#111111",
          gray: "#666666",
          lightGray: "#A3A3A3",
          lime: "#C6F24E",
          limeHover: "#B5E33E",
          danger: "#E53935",
          success: "#2E7D32",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(0, 0, 0, 0.05)",
        card: "0 4px 20px -2px rgba(17, 17, 17, 0.04)",
        float: "0 20px 40px -15px rgba(0, 0, 0, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
