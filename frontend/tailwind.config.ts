import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        severity: {
          low: {
            DEFAULT: '#22c55e', // green-500
            light: '#dcfce7',   // green-100
            text: '#166534',    // green-800
          },
          medium: {
            DEFAULT: '#f59e0b', // amber-500
            light: '#fef3c7',   // amber-100
            text: '#92400e',    // amber-800
          },
          high: {
            DEFAULT: '#ef4444', // red-500
            light: '#fee2e2',   // red-100
            text: '#991b1b',    // red-800
          },
        },
        brand: {
          DEFAULT: '#4f46e5', // indigo-600
          light: '#e0e7ff',   // indigo-100
          dark: '#3730a3',    // indigo-800
        }
      }
    },
  },
  plugins: [],
};
export default config;
