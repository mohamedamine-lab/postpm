import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          base: '#0A0A0F',
          surface: '#12121A',
          elevated: '#1A1A25',
          border: '#2A2A3A',
          'border-bright': '#3A3A4A',
          text: '#F0F0F5',
          muted: '#9999AA',
          tertiary: '#666677',
          accent: '#6C63FF',
          'accent-bright': '#8B83FF',
          'accent-dim': '#4A43CC',
          rose: '#FF4D8D',
          success: '#34D399',
          warning: '#FBBF24',
        },
      },
      fontFamily: {
        heading: ['Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
