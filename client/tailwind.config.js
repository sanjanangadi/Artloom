/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FDFAF5',
        terracotta: { DEFAULT: '#C85A32', light: '#E07550', dark: '#A04520' },
        forest: { DEFAULT: '#1B4332', light: '#2D6A4F', dark: '#0D2B1E' },
        gold: { DEFAULT: '#B8973A', light: '#D4B05A', dark: '#8A6E20' },
        beige: { DEFAULT: '#F0E8D8', dark: '#E0D0B8' },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['Lato', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
