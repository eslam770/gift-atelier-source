/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef3f0',
          100: '#d8e4de',
          200: '#b3c9bf',
          300: '#8aa99b',
          400: '#5f8575',
          500: '#3f6857',
          600: '#2c5446',
          700: '#1f3a33',
          800: '#16291f',
          900: '#0e1a15',
        },
        cream: {
          50: '#fcfaf5',
          100: '#f7f3ea',
          200: '#efe9dc',
          300: '#e3dac6',
          400: '#d2c5a6',
        },
        gold: {
          50: '#fbf6ea',
          100: '#f3e8cd',
          200: '#e7d4a3',
          300: '#d9bd78',
          400: '#c6a15b',
          500: '#b08a45',
          600: '#8f6f36',
          700: '#6e5529',
        },
        ink: '#1d211d',
        muted: '#6b7268',
        line: '#e5dfd1',
      },
      fontFamily: {
        display: ['Amiri', 'serif'],
        body: ['Tajawal', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px rgba(31,58,51,0.08)',
        card: '0 8px 40px rgba(31,58,51,0.12)',
        gold: '0 10px 30px rgba(198,161,91,0.35)',
        glow: '0 0 0 4px rgba(198,161,91,0.18)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'slow-zoom': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.08)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 1.4s linear infinite',
        'slow-zoom': 'slow-zoom 18s ease-in-out infinite alternate',
      },
    },
  },
  plugins: [],
};
