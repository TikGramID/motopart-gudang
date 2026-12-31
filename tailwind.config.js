/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: '#EA580C',
        primary: { DEFAULT: '#A33900', container: '#CC4900', on: '#FFFFFF', 'on-container': '#FFFBFF' },
        secondary: { DEFAULT: '#974726', container: '#FF9971', on: '#FFFFFF', 'on-container': '#772F0F' },
        tertiary: { DEFAULT: '#005DA8', container: '#0076D2', on: '#FFFFFF' },
        error: { DEFAULT: '#BA1A1A', container: '#FFDAD6', 'on-container': '#93000A' },
        surface: {
          DEFAULT: '#F8F9FF',
          dim: '#CBDBF5',
          lowest: '#FFFFFF',
          low: '#EFF4FF',
          mid: '#E5EEFF',
          high: '#DCE9FF',
        },
        ink: { DEFAULT: '#0B1C30', soft: '#5A4138' },
        line: { DEFAULT: '#8E7166', soft: '#E2BFB2' },
        safe: { DEFAULT: '#15803D', bg: '#DCFCE7', on: '#14532D' },
        lowstock: { DEFAULT: '#B45309', bg: '#FEF3C7', on: '#78350F' },
        empty: { DEFAULT: '#B91C1C', bg: '#FEE2E2', on: '#7F1D1D' },
      },
      borderRadius: { sm: '4px', DEFAULT: '8px', md: '12px', lg: '16px', full: '9999px' },
      spacing: {
        'gutter-xs': '4px', 'gutter-sm': '8px', 'gutter-md': '16px',
        'gutter-lg': '24px', 'gutter-xl': '32px', section: '40px',
        'page-margin': '16px', 'touch-min': '44px',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['"Source Code Pro"', 'monospace'],
      },
      fontSize: {
        'headline-lg': ['28px', { lineHeight: '34px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.15px', fontWeight: '700' }],
        'title-lg': ['18px', { lineHeight: '24px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '22px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px' }],
        'body-md': ['14px', { lineHeight: '20px' }],
        'label-lg': ['14px', { lineHeight: '20px', fontWeight: '600', letterSpacing: '0.1px' }],
        'label-md': ['12px', { lineHeight: '16px', fontWeight: '600', letterSpacing: '0.2px' }],
        'mono-md': ['14px', { lineHeight: '20px', fontFamily: '"Source Code Pro", monospace', fontWeight: '600' }],
        'mono-sm': ['12px', { lineHeight: '16px', fontFamily: '"Source Code Pro", monospace', fontWeight: '500' }],
      },
    },
  },
  plugins: [],
}
