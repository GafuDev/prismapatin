/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F8FAFC",
        primary: "#F472B6", // Rosa Primario
        secondary: "#A78BFA", // Morado Acento
        accent: "#60A5FA", // Azul Acento
        "main-black": "#0F172A", // Negro Principal
        "main-gray": "#64748B", // Gris Texto/Bordes
        "hero-pink": "#FDF2F8", // Rosa Fondo Hero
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
