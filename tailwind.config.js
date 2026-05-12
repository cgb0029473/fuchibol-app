/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Colores del césped y campo de fútbol
        field: {
          grass: "#2d8a3e",
          line: "#ffffff",
          dark: "#1e5c2a",
        },
        // Colores de la app
        primary: "#10b981", // verde esmeralda
        secondary: "#1f2937",
      },
    },
  },
  plugins: [],
};
