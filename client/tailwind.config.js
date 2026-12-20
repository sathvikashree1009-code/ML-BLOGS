/** @type {import('tailwindcss').Config} */

// Brand palette — Blush Pink · Deep Wine · Kelly Green
const blush = {
  50: '#FFF7F7',
  100: '#FDECEC',
  200: '#F9D9D9',
  300: '#F4C2C2',
  400: '#EBA4A6',
  500: '#DE8288',
  600: '#C9636D',
  700: '#AB4A57',
  800: '#8A3A47',
  900: '#6B2D39',
  950: '#3E1720',
};

const wine = {
  50: '#FBF4F6',
  100: '#F6E7EC',
  200: '#EDCDD8',
  300: '#DEA5B9',
  400: '#CA7894',
  500: '#B25374',
  600: '#9A3D5E',
  700: '#82304F',
  800: '#722F45',
  900: '#5A2438',
  950: '#351320',
};

const kelly = {
  50: '#F4FBEC',
  100: '#E6F6D6',
  200: '#CDECB1',
  300: '#AADD81',
  400: '#80CD4D',
  500: '#4CBB17',
  600: '#3EA212',
  700: '#318110',
  800: '#286612',
  900: '#235513',
  950: '#0F2F06',
};

// Warm neutral scale (ivory → charcoal) with a hint of rose undertone
const warm = {
  50: '#FAF7F5',
  100: '#F5F0EC',
  200: '#EBE2DC',
  300: '#D9CEC7',
  400: '#A89FA3',
  500: '#77717A',
  600: '#5E585F',
  700: '#453F47',
  800: '#322D34',
  900: '#28242A',
  950: '#1B181D',
};

const mutedRed = {
  50: '#FDF3F2',
  100: '#FBE5E3',
  200: '#F5CBC8',
  300: '#EBA6A1',
  400: '#DC7871',
  500: '#C9544B',
  600: '#B03E35',
  700: '#93322B',
  800: '#7A2C26',
  900: '#672924',
  950: '#371311',
};

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        blush,
        wine,
        kelly,
        ivory: '#FAF7F5',
        cream: '#FFFDFB',
        charcoal: '#28242A',
        muted: '#77717A',
        // Legacy aliases so existing `blue-*` / `emerald-*` utility classes
        // automatically follow the new brand palette.
        blue: wine,
        emerald: kelly,
        green: kelly,
        gray: warm,
        red: mutedRed,
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(40, 36, 42, 0.04), 0 10px 30px -18px rgba(40, 36, 42, 0.18)',
        lift: '0 22px 48px -24px rgba(114, 47, 69, 0.38)',
        wine: '0 12px 28px -14px rgba(114, 47, 69, 0.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.4s ease-out both',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
