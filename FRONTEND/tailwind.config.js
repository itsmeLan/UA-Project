/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        black: 'var(--color-primary)',
        white: 'var(--color-bg)',
      }
    },
  },
  plugins: [],
}
