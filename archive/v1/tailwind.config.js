/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' }, screens: { '2xl': '1280px' } },
    extend: {
      colors: {
        // Logotipdan olingan brend ranglari
        forest: { 50: '#EEF5F0', 100: '#D6E8DC', 200: '#A9CDB5', 600: '#2D6A3E', 700: '#1F5530', 800: '#173F24', 900: '#0F2A18' },
        garnet: { 50: '#FBEEEF', 600: '#A3202A', 700: '#861A22' },
        lapis:  { 50: '#EEF4FB', 600: '#1E5AA8', 700: '#174683' },
        ochre:  { 100: '#F3E7CF', 500: '#B7842F', 700: '#7A5418' },
        stone:  { 50: '#F7F8F7', 100: '#EEF0EE', 200: '#DDE1DE', 300: '#C3C9C5', 500: '#6B746E', 600: '#4E5651', 700: '#3A413C', 900: '#151A17' },
      },
      fontFamily: {
        display: ['"Source Serif 4"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Golos Text"', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
      },
      maxWidth: { prose: '68ch' },
    },
  },
  plugins: [],
};
