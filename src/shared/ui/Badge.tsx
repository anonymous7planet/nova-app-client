/** 작은 표시 (상태, 개수, "대표" 등). @example <Badge tone="success">답변 완료</Badge> */
import { cva, type VariantProps } from 'class-variance-authority';
import { Text } from 'react-native';
import { cn } from '@/shared/utils/cn';

const badgeVariants = cva(
  'self-start overflow-hidden rounded-full px-2.5 py-0.5 text-xs font-semibold',
  {
    variants: {
      tone: {
        primary: 'bg-primary text-primary-foreground',
        soft: 'bg-primary/10 text-primary',
        muted: 'bg-muted text-muted-foreground',
        success: 'bg-success/10 text-success',
        warning: 'bg-warning/10 text-warning',
        danger: 'bg-danger text-white dark:text-black',
      },
    },
    defaultVariants: { tone: 'soft' },
  },
);

export interface BadgeProps extends VariantProps<typeof badgeVariants> {
  children: string | number;
  className?: string;
}

export function Badge({ tone, className, children }: BadgeProps) {
  return <Text className={cn(badgeVariants({ tone }), className)}>{children}</Text>;
}
