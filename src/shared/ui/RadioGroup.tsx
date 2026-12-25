/**
 * 여러 개 중 하나 고르기
 *
 * @example
 * <RadioGroup
 *   label={t('signup.gender')}
 *   options={GenderCode.options(t)}
 *   value={gender}
 *   onValueChange={setGender}
 * />
 */
import { Pressable, Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';
import type { CodeOption } from '@/shared/utils/code';
import { Icon } from './Icon';

export interface RadioGroupProps<T extends string> {
  /** 묶음 이름 (화면 낭독기용) */
  label: string;
  options: readonly CodeOption<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  className?: string;
}

export function RadioGroup<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: RadioGroupProps<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className={className}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: isSelected }}
            onPress={() => onValueChange(option.value)}
            className="min-h-12 flex-row items-center gap-2"
          >
            <Icon
              name={isSelected ? 'radio-button-on' : 'radio-button-off'}
              className={cn(isSelected ? 'text-primary' : 'text-muted-foreground')}
            />
            <Text className="flex-1 text-base text-foreground">{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
