import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Geist Variable'", 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ["'Geist Mono Variable'", 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      keyframes: {
        dash: {
          '0%': { strokeDashoffset: '1' },
          '100%': { strokeDashoffset: '0' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)', filter: 'blur(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)', filter: 'none' },
        },
        draw: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        drift: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '30px 30px' },
        },
        pop: {
          '0%': { transform: 'scale(0)' },
          '60%': { transform: 'scale(1.45)' },
          '100%': { transform: 'scale(1)' },
        },
        ripple: {
          '0%': { transform: 'scale(0.4)', opacity: '0' },
          '8%': { transform: 'scale(0.5)', opacity: '0.55' },
          '100%': { transform: 'scale(2.6)', opacity: '0' },
        },
        slide: {
          '0%': { opacity: '0', transform: 'translateX(-10px)', filter: 'blur(6px)' },
          '100%': { opacity: '1', transform: 'translateX(0)', filter: 'none' },
        },
        card: {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(6px)', filter: 'blur(6px)' },
          '100%': { opacity: '1', transform: 'none', filter: 'none' },
        },
        sheet: {
          '0%': { opacity: '0', transform: 'translateY(32px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        fadein: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        ring: {
          '0%': { transform: 'scale(0.55)', opacity: '0.5' },
          '100%': { transform: 'scale(1.7)', opacity: '0' },
        },
      },
      animation: {
        dash: 'dash 2.6s cubic-bezier(0.6, 0, 0.2, 1) both',
        rise: 'rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        draw: 'draw 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        drift: 'drift 8s linear infinite',
        ring: 'ring 3.6s ease-out infinite',
        pop: 'pop 0.55s cubic-bezier(0.3, 0.7, 0.4, 1.3) both',
        ripple: 'ripple 1.1s cubic-bezier(0.2, 0.7, 0.3, 1) both',
        slide: 'slide 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        card: 'card 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both',
        sheet: 'sheet 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both',
        fadein: 'fadein 1.8s ease-out both',
      },
    },
  },
  plugins: [],
}

export default config
