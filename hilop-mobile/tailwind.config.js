/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#76B82A',
          light: '#82BC00',
          muted: 'rgba(118, 184, 42, 0.15)',
        },
        ink: '#050506',
        surface: '#0c0c0e',
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
