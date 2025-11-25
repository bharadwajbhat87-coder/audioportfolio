/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e0fcff',
          100: '#b8f6ff',
          200: '#8cede6',
          300: '#5dd6d9',
          400: '#35bcc6',
          500: '#00a5b4',
          600: '#008491',
          700: '#00626d',
          800: '#004049',
          900: '#002126',
        },
        accent: {
          50: '#ffebfb',
          100: '#ffc8f5',
          200: '#ff9eec',
          300: '#ff6de2',
          400: '#ff3cd6',
          500: '#f016be',
          600: '#c00d99',
          700: '#8f0672',
          800: '#5f034b',
          900: '#310125',
        },
        sunset: {
          50: '#fff4e5',
          100: '#ffe4bf',
          200: '#ffcd94',
          300: '#ffb25f',
          400: '#ff9230',
          500: '#ff7300',
          600: '#db5a00',
          700: '#b24400',
          800: '#873100',
          900: '#5a1d00',
        },
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(14, 165, 233, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(14, 165, 233, 0.8), 0 0 30px rgba(14, 165, 233, 0.6)' },
        },
      },
    },
  },
  plugins: [],
}

