/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: 'rgb(var(--color-bg-rgb) / <alpha-value>)',
          surface: 'rgb(var(--color-surface-rgb) / <alpha-value>)',
          ink: 'rgb(var(--color-text-primary-rgb) / <alpha-value>)',
          muted: 'rgb(var(--color-text-secondary-rgb) / <alpha-value>)',
          gold: 'rgb(var(--color-gold-accent-rgb) / <alpha-value>)',
          border: 'rgb(var(--color-border-rgb) / <alpha-value>)',
          hover: 'rgb(var(--color-hover-bg-rgb) / <alpha-value>)',
          beige: 'rgb(var(--color-soft-beige-rgb) / <alpha-value>)',
          success: 'rgb(var(--color-success-rgb) / <alpha-value>)',
          warning: 'rgb(var(--color-warning-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        heading: ['Manrope', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(26, 26, 26, 0.04)',
        elevated: '0 8px 24px rgba(26, 26, 26, 0.06)',
      },
    },
  },
  plugins: [],
};
