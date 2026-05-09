/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        amazon: {
          dark: '#131921',
          light: '#232f3e',
          accent: '#febd69',
          hover: '#f3a847',
        },
        tech: {
          blue: '#0071CE',
          slate: '#0F172A',
          amber: '#F59E0B'
        }
      }
    },
  },
  plugins: [],
}

