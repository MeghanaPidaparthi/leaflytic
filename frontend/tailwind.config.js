const defaultTheme = require("tailwindcss/defaultTheme");

module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // Include all source files
  ],
  theme: {
    extend: {
      colors: {
        white: "#fff",
        black: "#000",
        green: {
          700: "#013220", // Button and border color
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
