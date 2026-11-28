/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Core brand palette — Warm Paper & Ink Street Loyalty
        paper: '#F7F4EC',
        card: '#FCFAF5',
        ink: '#101A2B',
        muted: '#4B5566',
        amber: {
          DEFAULT: '#F2A33A',
          light: '#FEAD44',
        },
        teal: {
          DEFAULT: '#136B5E',
          light: '#439182',
        },
        warmBorder: '#DAD3C2',
        handle: '#B9C2D0',
        danger: '#B3261E',
        mapBlock: '#E6DDC8',
        mapBlockShadow: '#D2C7AE',
        mapPark: '#CBE0D5',
        dashedPin: '#8793A6',
        // Stitch color system extras (used by some screens)
        surface: '#fcf9f1',
        'surface-dim': '#dcdad2',
        'surface-bright': '#fcf9f1',
        'surface-container': '#f1eee6',
        'surface-container-low': '#f6f3eb',
        'surface-container-high': '#ebe8e0',
        'surface-container-lowest': '#ffffff',
        'surface-container-highest': '#e5e2da',
        'on-surface': '#1c1c17',
        'on-surface-variant': '#45474c',
        'outline': '#75777d',
        'outline-variant': '#c5c6cd',
        'primary-container': '#121c2d',
        'on-primary-container': '#7a8499',
        'secondary-container': '#fead44',
        'on-secondary-container': '#6e4300',
        'tertiary-container': '#00201b',
        'on-tertiary-container': '#439182',
        'tertiary-fixed-dim': '#88d5c5',
        'primary-fixed-dim': '#bdc7de',
        // Alexandria High-End Editorial tokens (used on landing page — warm yellow/amber accent)
      },
      fontFamily: {
        sans: ['var(--font-dm-sans)', '"DM Sans"', 'sans-serif'],
      },
      fontSize: {
        'label-tracked': ['12px', { lineHeight: '16px', letterSpacing: '2px', fontWeight: '700' }],
        'label-sm': ['12px', { lineHeight: '16px', fontWeight: '500' }],
        'label-chip': ['14px', { lineHeight: '18px', fontWeight: '700' }],
        'body-md': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'body-md-medium': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        'body-lg': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'title-sm': ['16px', { lineHeight: '22px', fontWeight: '700' }],
        'title-md': ['18px', { lineHeight: '24px', fontWeight: '700' }],
        'headline-sm': ['20px', { lineHeight: '28px', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '-0.2px', fontWeight: '700' }],
        'headline-lg-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.3px', fontWeight: '700' }],
        'headline-lg': ['34px', { lineHeight: '42px', letterSpacing: '-0.5px', fontWeight: '700' }],
      },
      borderRadius: {
        'card': '16px',
        'card-lg': '20px',
        'chip': '12px',
        'sheet': '28px',
        'btn': '16px',
      },
      boxShadow: {
        'card': '4px 4px 0px rgba(16, 26, 43, 0.08)',
        'card-strong': '6px 6px 0px rgba(16, 26, 43, 0.14)',
        'btn': '3px 3px 0px rgba(16, 26, 43, 0.15)',
        'btn-sm': '2px 2px 0px rgba(16, 26, 43, 0.12)',
        'sheet': '0px -8px 24px rgba(16, 26, 43, 0.06), 0px -1px 0px #DAD3C2',
        'map-block': '6px 8px 0px #D2C7AE',
        'pin': '0 4px 10px rgba(16, 26, 43, 0.18)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-dot': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        'scan-line': {
          '0%, 100%': { top: '15%' },
          '50%': { top: '75%' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'pulse-dot': 'pulse-dot 1.5s ease-in-out infinite',
        'scan-line': 'scan-line 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
