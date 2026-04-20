import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#0A0A0B',
        'ink-2': '#131316',
        'ink-3': '#1C1C20',
        rule: '#2B2B31',
        'rule-2': '#3A3A42',
        bone: '#ECE6D6',
        'bone-dim': '#8F887B',
        'bone-mute': '#5E584F',
        flash: '#FF5C1C',
        'flash-dim': '#A53A11',
        cool: '#8AD5D2',
        'cool-dim': '#4E7E7B',
        rust: '#B3341A',
        // Legacy aliases (kept so nothing breaks if referenced):
        'dj-purple': '#FF5C1C',
        'dj-teal': '#8AD5D2',
        'dj-dark': '#0A0A0B',
        'dj-surface': '#131316',
        'dj-border': '#2B2B31',
      },
      fontFamily: {
        display: ['"Archivo Black"', '"Archivo"', 'ui-sans-serif', 'sans-serif'],
        sans: ['"Archivo"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      letterspacing: {
        'tightest-2': '-0.04em',
      },
      keyframes: {
        'marquee-x': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'scan-x': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'blink': {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0.2' },
        },
        'vinyl-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'vu-pulse': {
          '0%, 100%': { opacity: '0.4', transform: 'scaleY(0.4)' },
          '50%': { opacity: '1', transform: 'scaleY(1)' },
        },
        'flicker': {
          '0%, 96%, 100%': { opacity: '1' },
          '97%': { opacity: '0.55' },
          '98%': { opacity: '1' },
          '99%': { opacity: '0.8' },
        },
      },
      animation: {
        'marquee-x': 'marquee-x 40s linear infinite',
        'scan-x': 'scan-x 1.4s ease-in-out infinite',
        'fade-up': 'fade-up 300ms ease-out both',
        'blink': 'blink 1.2s step-end infinite',
        'vinyl-spin': 'vinyl-spin 6s linear infinite',
        'vu-pulse': 'vu-pulse 0.9s ease-in-out infinite',
        'flicker': 'flicker 4s linear infinite',
      },
      backgroundImage: {
        'grain':
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.93  0 0 0 0 0.9  0 0 0 0 0.84  0 0 0 0.08 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        'scanlines':
          'repeating-linear-gradient(0deg, rgba(236,230,214,0.02) 0 1px, transparent 1px 3px)',
      },
    },
  },
  plugins: [],
};

export default config;
