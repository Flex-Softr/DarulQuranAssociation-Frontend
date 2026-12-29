import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './pages/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['NotoSerifBengali', 'Noto Serif Bengali', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Arial'],
        serif: ['NotoSerifBengali', 'Noto Serif Bengali', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          primary: '#096f40',
          DEFAULT: '#096f40',
          dark: '#075c35',
        },
        secondary: '#eb9530',
        // Staff dashboard palette
        dash: {
          ink: '#14241c',
          muted: '#55655c',
          line: '#dee5df',
          field: '#c6d1c9',
          ground: '#f4f6f3',
          tint: '#e4f0e9',
          deep: '#0a3524',
        },
      },
    },
  },
  plugins: [],
}

export default config
