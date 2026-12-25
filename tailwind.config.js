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
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      colors: {
        // Theme colors: values for cream and night live in src/index.css
        paper: 'var(--paper)',
        ink: 'var(--ink)',
        text: 'var(--text)',
        sub: 'var(--sub)',
        body2: 'var(--body2)',
        rule: 'var(--rule)',
        line: 'var(--line)',
        dash: 'var(--dash)',
        panel: 'var(--panel)',
        hover: 'var(--hover)',
        btnb: 'var(--btnb)',
        strong: 'var(--strong)',
        pillbg: 'var(--pillbg)',
        pillfg: 'var(--pillfg)',
        beli: 'var(--beli)',
        warn: 'var(--warn)',
        // shadcn/ui colors, same as the portfolio
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
    },
  },
  plugins: [animate],
}
