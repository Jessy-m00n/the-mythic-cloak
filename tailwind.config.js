/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' }
        },
        twinkle: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.95' }
        }
      },
      animation: {
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        twinkle: 'twinkle 5s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
