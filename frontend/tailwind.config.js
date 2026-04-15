/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core Palette (User-specified)
        'bg-primary': '#0B0B0B',
        'bg-secondary': '#1F1F1F',
        'bg-tertiary': '#1A1A1A',
        'bg-elevated': '#222222',
        'bg-hover': '#2A2A2A',

        'text-primary': '#F5F5F5',
        'text-secondary': '#A0A0A0',
        'text-tertiary': '#666666',
        'text-disabled': '#444444',

        'border-default': 'rgba(255, 255, 255, 0.06)',
        'border-subtle': 'rgba(255, 255, 255, 0.03)',
        'border-strong': '#C9A227',

        // Status
        'severity-critical': '#EF4444',
        'severity-high': '#F97316',
        'severity-medium': '#C9A227',
        'severity-info': '#60A5FA',
        'status-active': '#10B981',
        'status-inactive': '#444444',
        'status-warning': '#F97316',
        'status-error': '#EF4444',
        'status-success': '#10B981',
        'status-pending': '#C9A227',

        // Primary - Gold
        primary: {
          DEFAULT: '#C9A227',
          hover: '#E6C55A',
          active: '#B8962D',
          subtle: 'rgba(201, 162, 39, 0.1)',
        },

        accent: {
          gold: '#C9A227',
          'gold-light': '#E6C55A',
          'gold-dark': '#B8962E',
          amber: '#F59E0B',
          purple: '#8B5CF6',
          teal: '#14B8A6',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'SF Mono', 'monospace'],
      },
      fontSize: {
        'display': '2rem',
        'h1': '1.75rem',
        'h2': '1.375rem',
        'h3': '1.125rem',
        'body': '0.875rem',
        'label': '0.75rem',
        'caption': '0.6875rem',
      },
      spacing: {
        'sidebar': '250px',
        'navbar': '80px',
      },
      borderRadius: {
        'sm': '0.375rem',
        'md': '0.5rem',
        'lg': '0.75rem',
        'xl': '1.125rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'elevated': '0 8px 32px rgba(0, 0, 0, 0.6)',
        'gold': '0 4px 20px rgba(201, 162, 39, 0.15)',
        'gold-lg': '0 8px 30px rgba(201, 162, 39, 0.25)',
        'glow': '0 0 30px rgba(201, 162, 39, 0.4)',
      },
      transitionDuration: {
        'fast': '150ms',
        'normal': '250ms',
        'slow': '400ms',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(201, 162, 39, 0.2)' },
          '50%': { boxShadow: '0 0 30px rgba(201, 162, 39, 0.5)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 500ms ease-out forwards',
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        glow: 'glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}