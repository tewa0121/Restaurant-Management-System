/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        // The same font the design uses (it is loaded in index.html).
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Sans Ethiopic"',
          '"Abyssinica SIL"',
          'Nyala',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          DEFAULT: '#2f8f1f',
          dark: '#247217',
        },
        navy: '#0b1d3a',
      },
    },
  },
  plugins: [],
}