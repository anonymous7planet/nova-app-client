/**
 * 버튼
 *
 * @example
 * <Button onPress={save}>저장</Button>
 * <Button variant="outline" size="sm" onPress={close}>취소</Button>
 * <Button loading>저장 중</Button>
 */
import type { VariantProps } from 'class-variance-authority';
import { Pressable, Text, type PressableProps } from 'react-native';
import { cn } from '@/shared/utils/cn';
import { buttonTextVariants, buttonVariants } from './buttonVariants';
import { Spinner } from './Spinner';

export interface ButtonProps
  extends
    Omit<PressableProps, 'children' | 'disabled'>,
    Omit<VariantProps<typeof buttonVariants>, 'disabled'> {
  /** 버튼 글자 */
  children: string;
  disabled?: boolean;
  /** true 면 스피너를 보여 주고 버튼을 막는다 */
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  loading = false,
  disabled = false,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={cn(buttonVariants({ variant, size, disabled: isDisabled }), className)}
      {...props}
    >
      {loading && <Spinner size="small" className={buttonTextVariants({ variant })} />}
      <Text className={buttonTextVariants({ variant, size })}>{children}</Text>
    </Pressable>
  );
}
