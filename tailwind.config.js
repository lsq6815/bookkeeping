const tokens = require('./theme/tokens.json');

const fontSize = Object.fromEntries(
  Object.entries(tokens.fontSize).map(([name, [size, lineHeight]]) => [
    name,
    [`${size}px`, { lineHeight: `${lineHeight}px` }],
  ])
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: tokens.colors,
      borderRadius: tokens.radius,
      spacing: tokens.spacing,
      fontSize,
      fontFamily: {
        display: [tokens.fontFamily.display],
      },
    },
  },
  plugins: [],
};
