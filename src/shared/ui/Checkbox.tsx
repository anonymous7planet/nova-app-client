/**
 * 체크박스 + 글자. 글자를 눌러도 체크된다.
 *
 * @example <Checkbox label={t('login.rememberEmail')} checked={value} onCheckedChange={onChange} />
 */
import { Pressable, Text } from 'react-native';
import { cn } from '@/shared/utils/cn';
import { Icon } from './Icon';

export interface CheckboxProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  /** 오류 상태 (빨간색) */
  invalid?: boolean;
}

export function Checkbox({
  label,
  checked,
  onCheckedChange,
  disabled = false,
  invalid = false,
}: CheckboxProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => onCheckedChange(!checked)}
      className={cn('min-h-12 flex-row items-center gap-2', disabled && 'opacity-50')}
    >
      <Icon
        name={checked ? 'checkbox' : 'square-outline'}
        className={cn(checked ? 'text-primary' : 'text-muted-foreground', invalid && 'text-danger')}
      />
      <Text className="flex-1 text-base text-foreground">{label}</Text>
    </Pressable>
  );
}
