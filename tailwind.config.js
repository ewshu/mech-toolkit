import animate from 'tailwindcss-animate'

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="night"]'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Arial', 'sans-serif'],
        serif: ['"EB Garamond"', 'Georgia', 'serif'],
        display: ['"Instrument Serif"', '"Times New Roman"', 'serif'],
      },
    },
  },
  plugins: [animate],
}
