export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#101B33',
        brass: '#C8962E',
        midnight: '#0B1120',
        ivory: '#FAF9F6',
        gold: '#C8A24A',
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
        brand: ['Marcellus', 'serif'],
        display: ['"Playfair Display"', 'serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
    },
  },
}
