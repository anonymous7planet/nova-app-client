/**
 * Tailwind 설정 (NativeWind 4 는 Tailwind 3 을 쓴다)
 *
 * 색은 `src/shared/theme/colors.json` 한 곳에서만 바꾼다.
 * 여기서 CSS 변수로 만들어 `bg-primary`, `text-danger/10` 같은 클래스로 쓰고, 어두운 테마 색도 자동으로 바뀐다.
 */
const plugin = require('tailwindcss/plugin');
const colors = require('./src/shared/theme/colors.json');

/** '#6d5bd0' → '109 91 208' (투명도 클래스 `/10` 을 쓰려면 숫자 세 개여야 한다) */
const toChannels = (hex) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(' ');

const toVariables = (theme) =>
  Object.fromEntries(
    Object.entries(theme).map(([name, hex]) => [`--color-${name}`, toChannels(hex)]),
  );

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: Object.fromEntries(
        Object.keys(colors.light).map((name) => [
          name,
          `rgb(var(--color-${name}) / <alpha-value>)`,
        ]),
      ),
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({ ':root': toVariables(colors.light), '.dark:root': toVariables(colors.dark) });
    }),
  ],
};
