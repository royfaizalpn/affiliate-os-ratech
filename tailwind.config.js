/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050D1E',
          900: '#0B1936',
          800: '#11254E',
          700: '#193368',
        },
        tech: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
        },
        canvas: '#F4F6FA',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(5, 13, 30, 0.06), 0 1px 3px 0 rgba(5, 13, 30, 0.04)',
        card: '0 4px 20px -4px rgba(5, 13, 30, 0.08), 0 1px 2px 0 rgba(5, 13, 30, 0.03)',
        glow: '0 10px 30px -6px rgba(37, 99, 235, 0.35)',
        float: '0 20px 45px -12px rgba(5, 13, 30, 0.28)',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-7px)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(1.25)' },
        },
      },
      animation: {
        ticker: 'ticker 36s linear infinite',
        'float-slow': 'floatSlow 5.5s ease-in-out infinite',
        'float-delay': 'floatSlow 6.5s ease-in-out 1.4s infinite',
        'fade-in-up': 'fadeInUp 0.45s ease-out both',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
