/**
 * 눌러서 고르는 알약 모양 선택지 (예/아니오, 성별, 관심사)
 *
 * @example 하나만: <ChipGroup label="흡연" options={yesNo} value={[v]} onValueChange={([v]) => set(v)} />
 * @example 여러 개: <ChipGroup multiple max={5} label="관심사" options={hobbies} value={v} onValueChange={set} />
 */
import { Pressable, Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';

export interface ChipOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ChipGroupProps {
  label: string;
  options: readonly ChipOption[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  multiple?: boolean;
  /** 고를 수 있는 최대 개수 (`multiple` 일 때) */
  max?: number;
  /** 하나만 고를 때, 고른 것을 다시 누르면 비울 수 있는지 */
  clearable?: boolean;
}

export function ChipGroup({
  label,
  options,
  value,
  onValueChange,
  multiple = false,
  max = Infinity,
  clearable = false,
}: ChipGroupProps) {
  const isFull = multiple && value.length >= max;

  const toggle = (item: string) => {
    if (!multiple) onValueChange(clearable && value.includes(item) ? [] : [item]);
    else if (value.includes(item)) onValueChange(value.filter((v) => v !== item));
    else onValueChange([...value, item]);
  };

  return (
    <View
      accessibilityRole={multiple ? undefined : 'radiogroup'}
      accessibilityLabel={label}
      className="flex-row flex-wrap gap-2"
    >
      {options.map((option) => {
        const isSelected = value.includes(option.value);
        const isDisabled = option.disabled || (isFull && !isSelected);
        return (
          <Pressable
            key={option.value}
            accessibilityRole={multiple ? 'checkbox' : 'radio'}
            accessibilityLabel={option.label}
            accessibilityState={{ checked: isSelected, disabled: isDisabled }}
            disabled={isDisabled}
            onPress={() => toggle(option.value)}
            className={cn(
              'min-h-11 justify-center rounded-full border border-input bg-card px-4',
              isSelected && 'border-primary bg-primary',
              isDisabled && 'opacity-40',
            )}
          >
            <Text
              className={cn(
                'text-sm font-medium text-foreground',
                isSelected && 'text-primary-foreground',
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
