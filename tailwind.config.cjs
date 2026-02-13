module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Space Grotesk'", "system-ui", "sans-serif"],
        serif: ["'Instrument Serif'", "serif"]
      },
      colors: {
        ink: "#0B0B0B",
        snow: "#F5F2EE"
      }
    }
  },
  plugins: []
};
