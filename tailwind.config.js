/** @type {import('tailwindcss').Config} */
// v3 "Akademik nashr": barcha ranglar src/input.css dagi CSS o'zgaruvchilaridan (light/dark)
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ['./index.html', './news.html', './src/**/*.js'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2.5rem' }, screens: { '2xl': '1320px' } },
    extend: {
      colors: {
        surface: { DEFAULT: v('surface'), 2: v('surface-2'), 3: v('surface-3') },
        line:    { DEFAULT: v('line'), strong: v('line-strong') },
        fg:      { DEFAULT: v('fg'), 2: v('fg-2'), 3: v('fg-3') },
        brand:   { DEFAULT: v('brand'), 2: v('brand-2'), on: v('on-brand') },
        ochre:   v('ochre'),
        // Chuqur yashil lenta (qabul, footer) — ikkala rejimda ham qorong'i
        deep:    { DEFAULT: '#0B3A28', 2: '#0F4A33', 3: '#082B1E', fg: '#F1F6F3', muted: '#BFD6C9', acc: '#E2B45A', line: '#2C5A46' },
      },
      fontFamily: {
        serif: ['Literata', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Golos Text"', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
      },
      fontSize: {
        eyebrow: ['0.9375rem', { lineHeight: '1.4', fontWeight: '600' }],
        lead: ['clamp(1.125rem, 1rem + .45vw, 1.3125rem)', { lineHeight: '1.6' }],
        h3: ['clamp(1.25rem, 1.1rem + .5vw, 1.5rem)', { lineHeight: '1.25' }],
        h2: ['clamp(2rem, 1.45rem + 2.2vw, 3.25rem)', { lineHeight: '1.08', letterSpacing: '-0.015em' }],
        h1: ['clamp(2.6rem, 1.7rem + 4vw, 5.25rem)', { lineHeight: '1.02', letterSpacing: '-0.022em' }],
        stat: ['clamp(2.75rem, 2rem + 3vw, 4.5rem)', { lineHeight: '1', letterSpacing: '-0.02em' }],
      },
      maxWidth: { prose: '65ch' },
    },
  },
  plugins: [],
};
