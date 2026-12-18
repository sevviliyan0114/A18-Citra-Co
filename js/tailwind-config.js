// Shared Tailwind theme. The CLI scans all three pages and their JavaScript.
module.exports = {
  content: ["./*.html", "./js/*.js"],
  theme: {
    extend: {
      colors: {
        citrus: "#e87922",
        mist: "#eef0f1",
        sand: "#f1ede6",
        ink: "#292524",
      },
      fontFamily: {
        serif: ["Georgia", "Times New Roman", "serif"],
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
    },
  },
  plugins: [],
};
