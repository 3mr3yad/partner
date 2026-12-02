/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        cairo: ['Cairo', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#1B2A4A',
          light: '#273B66',
          dark: '#111C33',
        },
        teal: {
          DEFAULT: '#2B7A78',
          light: '#3AAFA9',
          soft: '#E6F4F3',
        },
      },
    },
  },
  plugins: [],
};
