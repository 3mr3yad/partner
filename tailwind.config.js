/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Readex Pro covers both Arabic and Latin with the same geometric feel.
        sans: ['"Readex Pro"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Dark-blue surfaces, from page background up to raised elements
        night: {
          DEFAULT: '#050A1F',
          2: '#0A1330',
          3: '#0F1C45',
          4: '#18295C',
        },
        // Neon green, the brand accent
        neon: {
          DEFAULT: '#39FF88',
          light: '#8BFFBE',
          dark: '#16D96A',
        },
        // Electric blue, the secondary accent used in gradients
        electric: {
          DEFAULT: '#3D7BFF',
          light: '#7AA5FF',
        },
        mist: '#9AA6C8', // muted text on dark
      },
      boxShadow: {
        neon: '0 0 0 1px rgba(57,255,136,.35), 0 10px 40px -8px rgba(57,255,136,.45)',
        'neon-sm': '0 0 20px -4px rgba(57,255,136,.55)',
        blue: '0 10px 40px -10px rgba(61,123,255,.55)',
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
