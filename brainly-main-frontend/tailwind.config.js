/** @type {import('tailwindcss').Config} */
export default {
  content: [ 
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Gabarito Variable"', "system-ui", "sans-serif"],
        body: ['"Figtree Variable"', "system-ui", "sans-serif"],
      },
      colors: {
        // Robin's egg palette: the shell, the nest and the yolk
        egg: { DEFAULT: "#9fd8dc", deep: "#17626b", shell: "#edf7f7" },
        twig: { DEFAULT: "#2b211c", soft: "#6a5c54", line: "#e3dedb" },
        yolk: { DEFAULT: "#ffc531", soft: "#fff0c4" },
        gray: {
          100: "#eeeeef",
          200: "#e6e9ed",
          600: "#95989c"
        },
        purple: {
          200: "#d9ddee",
          500: "#9492db",
          600: "#7164c0",
        }
      }
    },
  },
  plugins: [
    // Styles only for devices that can hover, so touch users never miss a hidden control
    ({ addVariant }) => addVariant("hoverable", "@media (hover: hover)"),
  ],
}

