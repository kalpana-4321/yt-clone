/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Roboto",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      colors: {
        yt: {
          red: "#FF0000",
          black: "#0F0F0F",
          surface: "#F2F2F2",
          hover: "#E5E5E5",
          border: "#E5E5E5",
          muted: "#606060",
        },
      },
    },
  },
  plugins: [],
};
