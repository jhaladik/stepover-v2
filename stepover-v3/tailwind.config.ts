import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Decision Physics color palette
        'stepover': {
          dark: '#1a1a1a',
          darker: '#0d0d0d',
          accent: '#4CAF50',
          danger: '#FF6B6B',
          warning: '#FFA726',
          info: '#2196F3',
        },
      },
      animation: {
        'quantum-collapse': 'quantum 2s ease-in-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        quantum: {
          '0%, 100%': {
            transform: 'scale(1) rotate(0deg)',
            opacity: '1'
          },
          '50%': {
            transform: 'scale(1.1) rotate(180deg)',
            opacity: '0.8'
          },
        },
      },
    },
  },
  plugins: [],
}

export default config