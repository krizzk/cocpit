import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        omni: {
          navy: '#0F2C55',
          'navy-dark': '#0A2244',
          'navy-light': '#3B5AAF',
          orange: '#2DB7F5',
          'orange-dark': '#1B7EC8',
          'orange-light': '#8AD7FF',
          white: '#FFFFFF',
          'off-white': '#F4F8FF',
          'gray-100': '#F1F5FF',
          'gray-200': '#E2E8F0',
          'gray-300': '#CBD5E1',
          'gray-400': '#94A3B8',
          'gray-500': '#64748B',
          'gray-700': '#334155',
          'gray-900': '#0F172A',
        },
      },
      boxShadow: {
        horizon: '0 24px 80px rgba(15, 23, 42, 0.12)',
      },
      fontFamily: {
        geist: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
