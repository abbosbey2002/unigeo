/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' }, screens: { '2xl': '1280px' } },
    extend: {
      colors: {
        // Yer qatlamlari: bazalt (qorong'i), ohaktosh (yorug'), minerallar (aksentlar — har biri ma'noga ega)
        basalt:   { 950: '#0A0E0C', 900: '#111714', 800: '#18201C', 700: '#243029', 600: '#36443C', 400: '#7D8C83', 300: '#A9B6AE', 200: '#C9D2CC' },
        limestone:{ 50: '#F6F7F4', 100: '#ECEFE9', 200: '#DCE1D9', 300: '#C4CBC1' },
        gold:     { 300: '#F3CD72', 400: '#EBB93F', 500: '#E3A92B', 700: '#8F6410' },   // Au — Muruntov
        copper:   { 400: '#DB8159', 500: '#C9673E', 700: '#8A3F20' },                  // Cu — Olmaliq
        malachite:{ 300: '#7FD3A8', 500: '#2E9E6B', 700: '#1D6B47', 900: '#123F2B' },  // brend yashili
        uranium:  { 400: '#9BD84A', 500: '#7CB82F' },                                  // U — Uchquduq
        lapis:    { 400: '#6FA2EA', 500: '#3B7DD8', 700: '#22528F' },
        garnet:   { 500: '#B3263A', 600: '#951E30' },                                  // brend qizili
        surface:  { DEFAULT: 'rgb(var(--surface) / <alpha-value>)', 2: 'rgb(var(--surface-2) / <alpha-value>)', 3: 'rgb(var(--surface-3) / <alpha-value>)', 4: 'rgb(var(--surface-4) / <alpha-value>)' },
        line:     { DEFAULT: 'rgb(var(--line) / <alpha-value>)', strong: 'rgb(var(--line-strong) / <alpha-value>)' },
        fg:       { DEFAULT: 'rgb(var(--fg) / <alpha-value>)', 2: 'rgb(var(--fg-2) / <alpha-value>)', 3: 'rgb(var(--fg-3) / <alpha-value>)' },
        acc:      { gold: 'rgb(var(--acc-gold) / <alpha-value>)', copper: 'rgb(var(--acc-copper) / <alpha-value>)', mal: 'rgb(var(--acc-mal) / <alpha-value>)', lapis: 'rgb(var(--acc-lapis) / <alpha-value>)', uranium: 'rgb(var(--acc-uranium) / <alpha-value>)' },
      },
      // Mavzuga bog'liq tokenlar (src/input.css dagi --* o'zgaruvchilar; light/dark)
      fontFamily: {
        display: ['Unbounded', '"Arial Black"', 'Arial', 'sans-serif'],
        sans: ['"Golos Text"', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', '"SFMono-Regular"', 'Menlo', 'Consolas', 'monospace'],
      },
      maxWidth: { prose: '64ch' },
    },
  },
  plugins: [],
};
