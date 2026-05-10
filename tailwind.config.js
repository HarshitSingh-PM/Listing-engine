/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          0: "#0a0a0c",
          1: "#101015",
          2: "#16161d",
          3: "#1d1d27"
        },
        line: "#2a2a36",
        ink: {
          0: "#f5f5f7",
          1: "#c9c9d4",
          2: "#8a8a9a",
          3: "#5b5b6b"
        },
        brand: {
          DEFAULT: "#ff5a1f",
          50: "#fff2ec",
          100: "#ffd9c5",
          200: "#ffb189",
          300: "#ff8a4e",
          400: "#ff6b2a",
          500: "#ff5a1f",
          600: "#e64210",
          700: "#b8330b",
          800: "#8a260a",
          900: "#5c1a06"
        },
        ok: "#22c55e",
        warn: "#f59e0b",
        err: "#ef4444",
        info: "#3b82f6"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 4px 24px -4px rgba(0,0,0,0.4)",
        glow: "0 0 0 1px rgba(255,90,31,0.4), 0 8px 32px -8px rgba(255,90,31,0.35)"
      },
      animation: {
        "fade-in": "fadeIn .25s ease-out",
        "slide-up": "slideUp .3s ease-out",
        "pulse-soft": "pulseSoft 2.4s ease-in-out infinite",
        shimmer: "shimmer 1.6s linear infinite"
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        pulseSoft: {
          "0%,100%": { opacity: ".75" },
          "50%": { opacity: "1" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        }
      }
    }
  },
  plugins: []
};
