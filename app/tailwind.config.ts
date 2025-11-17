import type { Config } from "tailwindcss";

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        black: {
          "100": "#f8f9fa",
          "200": "#e9ecef",
          "300": "#dee2e6",
          "400": "#ced4da",
          "500": "#adb5bd",
          "600": "#6c757d",
          "700": "#495057",
          "800": "#343a40",
          "900": "#212529",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
