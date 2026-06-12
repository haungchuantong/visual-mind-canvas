import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        paper: '#f6f4ee',
        ink: '#1e1f1c',
        mist: '#ebe8df',
        line: '#32332f',
      },
      boxShadow: {
        node: '0 10px 30px rgba(29, 30, 27, 0.045)',
        panel: '0 18px 50px rgba(29, 30, 27, 0.08)',
      },
    },
  },
  plugins: [],
} satisfies Config;
