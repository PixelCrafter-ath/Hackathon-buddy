/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        'hb-bg': '#08090d',
        'hb-card': '#0f1118',
        'hb-card-hover': '#161822',
        'hb-border': '#1e2130',
        'hb-border-light': 'rgba(255, 255, 255, 0.08)',
        'hb-primary': '#6366f1',
        'hb-primary-hover': '#4f46e5',
        'hb-secondary': '#38bdf8',
        'hb-accent': '#a855f7',
        'hb-success': '#10b981',
        'hb-muted': '#94a3b8',
        'hb-faint': '#64748b',
      },
      backgroundImage: {
        'modern-gradient': 'linear-gradient(135deg, #4f46e5 0%, #38bdf8 100%)',
        'dark-gradient': 'linear-gradient(180deg, #0f1118 0%, #08090d 100%)',
        'subtle-surface': 'linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.005) 100%)',
      },
      boxShadow: {
        'subtle-glow': '0 0 24px rgba(99, 102, 241, 0.14)',
        'card-border': 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        'pill-glow': '0 0 32px rgba(255, 255, 255, 0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-up': 'slideUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'marquee': 'marquee 32s linear infinite',
        'marquee-slow': 'marquee 45s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
