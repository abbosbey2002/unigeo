/** @type {import('tailwindcss').Config} */
// unigeo.uz — minimalist light-mode academic palette derived from the official university emblem
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ['./index.html', './news.html', './src/**/*.js'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2.5rem' },
      screens: { '2xl': '1320px' },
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
        eyebrow: ['0.8125rem', { lineHeight: '1.4', fontWeight: '600', letterSpacing: '0.08em' }],
        lead: ['clamp(1.0625rem, 1rem + .35vw, 1.25rem)', { lineHeight: '1.65' }],
        h3: ['clamp(1.1875rem, 1.05rem + .4vw, 1.375rem)', { lineHeight: '1.3' }],
        h2: ['clamp(1.875rem, 1.4rem + 1.8vw, 2.75rem)', { lineHeight: '1.12', letterSpacing: '-0.015em' }],
        h1: ['clamp(2.25rem, 1.65rem + 2.6vw, 3.75rem)', { lineHeight: '1.08', letterSpacing: '-0.022em' }],
        stat: ['clamp(2.25rem, 1.75rem + 2vw, 3.25rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
      },
      maxWidth: { prose: '65ch' },
    },
  },
  plugins: [],
};
