import type { Config } from 'tailwindcss';

/**
 * Палитра: светлый бежевый, молочный, песочный, приглушённый коричневый
 * и мягкий природный акцент (шалфей) — по ТЗ и в духе описания студии.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FBF7F1',
        milk: '#F4EEE4',
        sand: '#E9DCC8',
        latte: '#CDB79B',
        taupe: '#8C7360',
        cocoa: '#5C4536',
        espresso: '#3B2C22',
        sage: '#7F8C75',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(59, 44, 34, 0.18)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};

export default config;
