/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'forge-black': '#0D0D0D',
        'iron-plate': '#1A1A1A',
        'soot': '#252525',
        'molten-copper': '#D4621A',
        'ember-glow': '#F29B3D',
        'ash-white': '#EDEAE3',
        'smoked-steel': '#8A8880',
        'forge-green': '#4CAF74',
        'cinder-red': '#C0392B',
        'hot-iron': '#2E2E2E',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        code: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'molten-glow': 'moltenGlow 3s infinite alternate ease-in-out',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        moltenGlow: {
          '0%': { boxShadow: '0 0 15px #D4621A, inset 0 0 10px rgba(212, 98, 26, 0.4)' },
          '100%': { boxShadow: '0 0 30px #F29B3D, inset 0 0 20px rgba(242, 155, 61, 0.6)' },
        }
      }
    },
  },
  plugins: [],
}
