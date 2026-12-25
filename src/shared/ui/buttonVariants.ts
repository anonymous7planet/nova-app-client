/**
 * 버튼 모양 정의 (cva: 변형별 클래스 이름 목록)
 *
 * 앱의 Text 는 부모의 글자색·크기를 물려받지 않으므로, 상자(`buttonVariants`)와 글자(`buttonTextVariants`)를 나눈다.
 */
import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'flex-row items-center justify-center gap-2 rounded-lg active:opacity-80',
  {
    variants: {
      variant: {
        primary: 'bg-primary',
        outline: 'border border-input bg-card',
        ghost: '',
        danger: 'bg-red-600',
      },
      // 손가락으로 누르기 쉽게 기본 높이를 48 로 둔다 (Android 권장 크기)
      size: { sm: 'h-10 px-3', md: 'h-12 px-4', lg: 'h-14 px-6' },
      disabled: { true: 'opacity-50' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export const buttonTextVariants = cva('font-semibold', {
  variants: {
    variant: {
      primary: 'text-primary-foreground',
      outline: 'text-foreground',
      ghost: 'text-foreground',
      danger: 'text-white',
    },
    size: { sm: 'text-sm', md: 'text-base', lg: 'text-lg' },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});
