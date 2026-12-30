/**
 * 동그란 그림과 그 아래 이름으로 여러 개 중 하나 고르기
 *
 * @example
 * <IconChoice
 *   label="화면 테마"
 *   options={[{ value: 'light', label: '밝게', icon: <Icon name="sunny-outline" /> }]}
 *   value={mode}
 *   onValueChange={setMode}
 * />
 */
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';

export interface IconChoiceProps<T extends string> {
  /** 묶음 이름 (화면 낭독기용) */
  label: string;
  options: readonly { value: T; label: string; icon: ReactNode }[];
  value: T;
  onValueChange: (value: T) => void;
}

export function IconChoice<T extends string>({
  label,
  options,
  value,
  onValueChange,
}: IconChoiceProps<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row gap-2">
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: isSelected }}
            onPress={() => onValueChange(option.value)}
            className="max-w-16 flex-1 items-center gap-1 active:opacity-70"
          >
            <View
              className={cn(
                'h-14 w-14 items-center justify-center rounded-full border-2 border-border bg-card',
                isSelected && 'border-primary bg-primary/10',
              )}
            >
              {option.icon}
            </View>
            <Text
              className={cn(
                'text-center text-xs text-muted-foreground',
                isSelected && 'font-semibold text-primary',
              )}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
