import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f2f9ff',
          100: '#dff0ff',
          200: '#b6deff',
          300: '#7cc1ff',
          400: '#3897ff',
          500: '#0e6bff',
          600: '#0052db',
          700: '#003eab',
          800: '#003180',
          900: '#022b66',
        },
        success: '#16a34a',
        warning: '#fbbf24',
        danger: '#dc2626',
      },
      fontFamily: {
        display: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
