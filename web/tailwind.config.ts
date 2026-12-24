import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // The only breakpoint: below this there's no room for the column beside the video.
    screens: { narrow: { max: '900px' } },
    extend: {
      colors: {
        ground: '#0c0d0f',
        panel: '#15171a',
        raised: '#23262b',
        line: '#2c3035',
        ink: { DEFAULT: '#f4f5f6', soft: '#a8aeb6', faint: '#757c85' },
        // Only for what needs the operator: targets, and anything waiting on them.
        attention: '#ffd11f',
        // Only for returning home, and for a lost link.
        scarlet: '#ba0c2f',
      },
      fontFamily: { sans: ['"Archivo Variable"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};

export default config;
