/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: '#8B1B1F',
        cream: '#FCEDE3',
        peach: '#D89C7A',
        apricot: '#F8D7A9',
        ink: '#31150F',
      },
      fontFamily: {
        heading: ['"Baloo Bhai 2"', '"Luckiest Guy"', 'system-ui', 'sans-serif'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
      },
      boxShadow: { soft: '0 2px 4px rgba(0,0,0,0.08)' },
    },
  },
  plugins: [],
}
