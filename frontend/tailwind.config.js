/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          0: 'var(--surface-0)',
          1: 'var(--surface-1)',
          2: 'var(--surface-2)',
          3: 'var(--surface-3)',
        },
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        severity: {
          critical: {
            text: '#ef4444',
            bg: 'rgba(239, 68, 68, 0.12)',
            border: 'rgba(239, 68, 68, 0.30)',
            glow: 'rgba(239, 68, 68, 0.20)',
          },
          high: {
            text: '#f97316',
            bg: 'rgba(249, 115, 22, 0.12)',
            border: 'rgba(249, 115, 22, 0.30)',
            glow: 'rgba(249, 115, 22, 0.20)',
          },
          medium: {
            text: '#eab308',
            bg: 'rgba(234, 179, 8, 0.12)',
            border: 'rgba(234, 179, 8, 0.30)',
            glow: 'rgba(234, 179, 8, 0.20)',
          },
          low: {
            text: '#6366f1',
            bg: 'rgba(99, 102, 241, 0.12)',
            border: 'rgba(99, 102, 241, 0.30)',
            glow: 'rgba(99, 102, 241, 0.20)',
          },
          clean: {
            text: '#10b981',
            bg: 'rgba(16, 185, 129, 0.12)',
            border: 'rgba(16, 185, 129, 0.30)',
            glow: 'rgba(16, 185, 129, 0.20)',
          },
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow-sky': '0 0 25px -5px rgba(124, 58, 237, 0.25)',
        'glow-violet': '0 0 25px -5px rgba(124, 58, 237, 0.28)',
        'glow-indigo': '0 0 25px -5px rgba(99, 102, 241, 0.25)',
        'glow-rose': '0 0 25px -5px rgba(244, 63, 94, 0.25)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 10px 25px -5px rgba(124, 58, 237, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.08)',
      },
      borderColor: {
        subtle: 'var(--border-subtle)',
        prominent: 'var(--border-prominent)',
      },
    },
  },
  plugins: [],
};
