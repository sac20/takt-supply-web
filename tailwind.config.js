/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./de/**/*.html",
    "./repuestos-descatalogados/**/*.html",
    "./marcas/**/*.html",
    "./sectores/**/*.html",
    "./impressum/**/*.html",
    "./datenschutz/**/*.html",
    "./agb/**/*.html",
    "./assets/js/**/*.js",
    "./_admin/public/**/*.{html,js}"
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#09101C',
          900: '#0F1A2C',
          800: '#17263D',
          700: '#233654',
        },
        takt: {
          orange: '#FF6600',
          orangeHover: '#E65C00',
          orangeText: '#C44900',
          orangeTextHover: '#9A3800',
          slate: '#475569',
          border: '#D0D6DF',
          surface: '#F8FAFC',
        }
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      }
    }
  },
  plugins: [],
};
