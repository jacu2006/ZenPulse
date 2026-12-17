/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'md-primary': '#FFB300',    // Sun Yellow
        'md-secondary': '#4285F4',  // Sky Blue
        'md-tertiary': '#34A853',   // Mint Green
        'md-surface': '#F8F9FA',    // Light Gray BG
        'md-on-surface': '#1A1C1E', // Dark Text
      },
      borderRadius: {
        'md-lg': '28px',
      },
      fontFamily: {
        sans: ['"Google Sans"', 'Roboto', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
