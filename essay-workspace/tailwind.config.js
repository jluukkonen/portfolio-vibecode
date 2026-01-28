/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      colors: {
        'paper-bg': '#fdfbf7',
        'ink-black': '#1a1a1a',
        'soft-blue': '#e0e7ff',
        'deep-blue': '#312e81',
        'accent-gold': '#d4a373'
      }
    },
  },
  plugins: [],
}
