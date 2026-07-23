module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        wine: '#163B72',
        rose: '#2F6FC2',
        blush: '#EDF3FB',
        ivory: '#F6F8FC',
        gold: '#D49A31',
        charcoal: '#152238',
        brand: {
          soft: '#EDF3FB',
          primary: '#163B72',
          rose: '#7EA7D9',
          gold: '#D49A31'
        }
      },
      boxShadow: {
        soft: '0 18px 50px rgba(15, 23, 42, 0.08)'
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif']
      }
    }
  },
  plugins: []
};
