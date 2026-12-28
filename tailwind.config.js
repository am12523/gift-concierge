/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#1f4d3f', dark: '#163a2f' },
        tint: '#e7f0eb',
        accent: '#f0b43c',
        ink: '#1b1b1b',
        soft: '#5a5a55',
        line: '#e0dcd2',
        page: '#f6f4ee',
        note: '#fdf6e3',
      },
      fontFamily: { display: ['"Space Grotesk"', 'system-ui', 'sans-serif'] },
    },
  },
};
