/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // GymOps Brand Colors
        cinnabar: {
          DEFAULT: '#EF4C37',
          50: '#FEF3F2',
          100: '#FDE7E4',
          200: '#FBCFC9',
          300: '#F8A699',
          400: '#F47D68',
          500: '#EF4C37',
          600: '#D43E2E',
          700: '#A83024',
          800: '#7D241B',
          900: '#521812',
        },
        jonquil: {
          DEFAULT: '#F7CB15',
          50: '#FEF9E7',
          100: '#FEF4CF',
          200: '#FCE99F',
          300: '#FADE6F',
          400: '#F9D442',
          500: '#F7CB15',
          600: '#C5A211',
          700: '#93790D',
          800: '#625009',
          900: '#312805',
        },
        verdigris: {
          DEFAULT: '#0CBABA',
          50: '#E6F9F9',
          100: '#CCF3F3',
          200: '#99E7E7',
          300: '#66DBDB',
          400: '#33CFCF',
          500: '#0CBABA',
          600: '#0A9595',
          700: '#077070',
          800: '#054A4A',
          900: '#022525',
        },
        violet: {
          DEFAULT: '#7B6D8D',
          50: '#F2F1F4',
          100: '#E5E3E9',
          200: '#CBC7D3',
          300: '#B1ABBD',
          400: '#978FA7',
          500: '#7B6D8D',
          600: '#625771',
          700: '#4A4155',
          800: '#312C38',
          900: '#19161C',
        },
      },
      fontFamily: {
        // Using Work Sans as Suisse Int'l placeholder
        // Replace with 'Suisse Int\'l', sans-serif when licensed
        'display': ['Work Sans', 'Helvetica Neue', 'Arial', 'sans-serif'],
        'heading': ['Work Sans', 'Helvetica Neue', 'Arial', 'sans-serif'],
        'body': ['Work Sans', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      fontWeight: {
        'display': '800', // Bold for Suisse Int'l style
        'heading': '700',
      },
    },
  },
  plugins: [],
}
