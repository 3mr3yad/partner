/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Gilroy is the brand face (Latin only); Arabic glyphs fall through to Readex Pro.
        sans: ['Gilroy', '"Readex Pro"', 'system-ui', 'sans-serif'],
      },
      colors: {
        /*
         * Idea Square identity. The violet scale is sampled from the logo gradient
         * (Identity/Logo: #7E1CFC -> #B651FC -> #EB87FC) and ink-2 is the wordmark purple (#160139).
         * The other ink steps are the dark surfaces of the approved website design.
         */
        ink: {
          DEFAULT: '#10012A', // page background
          2: '#160139', // brand deep purple: raised surfaces, inputs
          3: '#1C0436', // card surface
          4: '#280853', // dividers / raised
          glow: '#33026F', // background bloom
        },
        violet: {
          DEFAULT: '#B651FC', // logo gradient middle
          light: '#D27AFC', // highlights, primary button start
          deep: '#7E1CFC', // logo gradient start
          pink: '#EB87FC', // logo gradient end
        },
        mist: '#B8A9D9', // muted text on dark (lavender grey)
      },
      boxShadow: {
        violet: '0 12px 40px -10px rgba(182,81,252,.65)',
        'violet-sm': '0 0 20px -4px rgba(182,81,252,.6)',
        pink: '0 10px 40px -10px rgba(235,135,252,.55)',
        card: '0 1px 0 rgba(255,255,255,.04) inset, 0 20px 40px -24px rgba(0,0,0,.8)',
      },
      keyframes: {
        blob: {
          '0%,100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(30px,-40px) scale(1.1)' },
          '66%': { transform: 'translate(-20px,20px) scale(.95)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'marquee-rtl': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(50%)' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        gradient: {
          '0%,100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        flicker: {
          '0%,19%,21%,23%,25%,54%,56%,100%': { opacity: '1' },
          '20%,24%,55%': { opacity: '.55' },
        },
        scan: { from: { transform: 'translateY(-100%)' }, to: { transform: 'translateY(100%)' } },
      },
      animation: {
        blob: 'blob 14s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        marquee: 'marquee 35s linear infinite',
        'marquee-rtl': 'marquee-rtl 35s linear infinite',
        shimmer: 'shimmer 3s linear infinite',
        gradient: 'gradient 8s ease infinite',
        'spin-slow': 'spin 6s linear infinite',
        flicker: 'flicker 4s linear infinite',
        scan: 'scan 3.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
