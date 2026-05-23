/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        background: "#F8FAFC",
        primary: "#F472B6",
        secondary: "#A78BFA",
        accent: "#60A5FA",
        "main-black": "#0F172A",
        "main-gray": "#64748B",
        "hero-pink": "#FDF2F8",
      },
      fontFamily: {
        sans: ["Inter", "Satoshi", "sans-serif"],
      },
      spacing: {
        "8pt": "8px",
        "16pt": "16px",
        "24pt": "24px",
        "32pt": "32px",
        "64pt": "64px",
        "96pt": "96px",
      },
      borderRadius: {
        "3xl": "24px",
        "4xl": "32px",
      },
    },
  },

  plugins: [],
};