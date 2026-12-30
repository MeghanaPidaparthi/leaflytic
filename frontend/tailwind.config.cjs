const defaultTheme = require("tailwindcss/defaultTheme");

module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        white: "#fff",
        black: "#000",
        green: {
          700: "#013220", // Button and border color
          800: "#0b4a30", // Hover
        },
        gray: {
          100: "#f7f7f7", // Background light
          200: "#eaeaea", // Background lighter
          700: "#4b4b4b", // Light text below headings
        },
      },
      fontFamily: {
        heading: ["Fraunces", ...defaultTheme.fontFamily.serif], // For headings, including the Navbar
        body: ["Inter", ...defaultTheme.fontFamily.sans], // For paragraphs
      },
    },
  },
  plugins: [],
};
