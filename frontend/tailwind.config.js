/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefbfa",
          100: "#d3f3f0",
          200: "#a8e7e1",
          300: "#71d3ca",
          400: "#3fb6ac",
          500: "#249992",
          600: "#187a76",
          700: "#166260",
          800: "#164f4e",
          900: "#154241",
        },
        surface: { DEFAULT: "#f7f8f7", card: "#ffffff" },
        ink: { DEFAULT: "#1c2523", muted: "#5c6b68", faint: "#8b9895" },
        status: {
          pending: "#c98a2c",
          confirmed: "#249992",
          completed: "#3c7a3c",
          cancelled: "#b3463f",
          unpaid: "#b3463f",
          paid: "#3c7a3c",
          partial: "#c98a2c",
        },
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
