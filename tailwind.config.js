/** @type {import('tailwindcss').Config} */
// unigeo.uz — minimalist light-mode academic palette derived from the official university emblem
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ['./index.html', './news.html', './src/**/*.js'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem', xl: '2.5rem' },
      screens: { '2xl': '1480px' },
    },
    extend: {
      colors: {
        surface: { DEFAULT: v('surface'), 2: v('surface-2'), 3: v('surface-3') },
        line: { DEFAULT: v('line'), strong: v('line-strong') },
        fg: { DEFAULT: v('fg'), 2: v('fg-2'), 3: v('fg-3') },
        brand: { DEFAULT: v('brand'), 2: v('brand-2'), soft: v('brand-soft'), on: v('on-brand') },
        garnet: v('garnet'),
        ochre: v('ochre'),
        // Deep forest green structural bands (utility bar & footer) from official logo
        deep: {
          DEFAULT: '#0B3A28',
          2: '#0F4A33',
          3: '#07281C',
          fg: '#FFFFFF',
          muted: '#CBE0D4',
          acc: '#E2B45A',
          line: '#1F5640',
        },
      },
      fontFamily: {
        serif: ['Literata', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Golos Text"', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
      },
      fontSize: {
        eyebrow: ['0.875rem', { lineHeight: '1.4', fontWeight: '600', letterSpacing: '0.07em' }],
        lead: ['clamp(1.125rem, 1.05rem + .45vw, 1.35rem)', { lineHeight: '1.65' }],
        h3: ['clamp(1.25rem, 1.12rem + .45vw, 1.5rem)', { lineHeight: '1.28' }],
        h2: ['clamp(2rem, 1.45rem + 1.9vw, 2.875rem)', { lineHeight: '1.12', letterSpacing: '-0.015em' }],
        h1: ['clamp(2.375rem, 1.75rem + 2.6vw, 3.875rem)', { lineHeight: '1.08', letterSpacing: '-0.022em' }],
        stat: ['clamp(2.375rem, 1.85rem + 2vw, 3.375rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
      },
      maxWidth: { prose: '65ch' },
    },
  },
  plugins: [],
};
