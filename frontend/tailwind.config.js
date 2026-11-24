/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        curtin: {
          gold: '#D5A021',
          'gold-light': '#FDF6E2',
          'gold-dark': '#B38016',
          burgundy: '#7C1034',
          'burgundy-dark': '#550B23',
          charcoal: '#1E293B',
          dark: '#0F172A',
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif'
        ],
        mono: [
          'JetBrains Mono',
          'Fira Code',
          'Consolas',
          'monospace'
        ]
      }
    },
  },
  plugins: [],
}
