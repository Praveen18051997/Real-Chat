/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6', // Arctic Mint Teal
          600: '#0d9488', // Deep Nordic Teal
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#042f2e',
        },
        glacier: {
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
        },
        coral: {
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
        },
        marine: {
          bg: '#060D14',       // Midnight Deep Marine
          deck: '#09131D',     // Command Deck
          sidebar: '#0C1824',  // Feed Card
          card: '#0F1D2C',     // Main Chat Stage
          surface: '#142436',  // Elevated Sub-Cards
          border: '#1B324B',   // Deep Marine Slate Border
          hover: '#1A2E44',    // Hover State
          text: '#F1F7FB',     // Moonlight Frost White
          muted: '#7E9DB8',    // Muted Ice Slate
        },
        dark: {
          bg: '#060D14',
          deck: '#09131D',
          sidebar: '#0C1824',
          card: '#0F1D2C',
          surface: '#142436',
          border: '#1B324B',
          hover: '#1A2E44',
          text: '#F1F7FB',
          muted: '#7E9DB8',
        }
      },
      boxShadow: {
        'bento': '0 4px 20px -2px rgba(15, 36, 56, 0.06), 0 0 1px 1px rgba(15, 36, 56, 0.05)',
        'bento-dark': '0 10px 30px -4px rgba(0, 0, 0, 0.6), 0 0 1px 1px rgba(27, 50, 75, 0.8)',
        'bento-hover': '0 12px 32px -4px rgba(13, 148, 136, 0.15), 0 0 1px 1px rgba(13, 148, 136, 0.25)',
        'teal': '0 10px 25px -5px rgba(13, 148, 136, 0.35)',
        'teal-glow': '0 0 25px rgba(20, 184, 166, 0.45)',
        'cyan': '0 10px 25px -5px rgba(14, 165, 233, 0.35)',
        'coral': '0 8px 20px -4px rgba(244, 63, 94, 0.4)',
        'island': '0 16px 36px -12px rgba(15, 36, 56, 0.12), 0 0 1px 1px rgba(13, 148, 136, 0.15)',
        'island-dark': '0 20px 40px -12px rgba(0, 0, 0, 0.7), 0 0 1px 1px rgba(13, 148, 136, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'pulse-subtle': 'pulseSubtle 2s infinite',
        'bounce-typing': 'bounceTyping 1.4s infinite ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'scale(0.98)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        bounceTyping: {
          '0%, 80%, 100%': { transform: 'scale(0)' },
          '40%': { transform: 'scale(1)' },
        }
      }
    },
  },
  plugins: [],
}

