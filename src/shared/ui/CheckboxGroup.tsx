/**
 * 체크박스 여러 개로 여러 값을 고른다. `max` 개를 고르면 나머지는 눌리지 않는다.
 *
 * @example <CheckboxGroup label="관심사" options={hobbies} value={v} max={5} onValueChange={set} />
 */
import { View } from 'react-native';
import { Checkbox } from './Checkbox';
import type { ChipOption } from './ChipGroup';

export interface CheckboxGroupProps {
  label: string;
  options: readonly ChipOption[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  max?: number;
}

export function CheckboxGroup({
  label,
  options,
  value,
  onValueChange,
  max = Infinity,
}: CheckboxGroupProps) {
  const isFull = value.length >= max;
  return (
    <View accessibilityLabel={label} className="flex-row flex-wrap">
      {options.map((option) => {
        const isChecked = value.includes(option.value);
        return (
          // 휴대폰 세로 화면에서 두 칸씩 놓는다
          <View key={option.value} className="w-1/2 pr-2">
            <Checkbox
              label={option.label}
              checked={isChecked}
              disabled={option.disabled || (isFull && !isChecked)}
              onCheckedChange={(checked) =>
                onValueChange(
                  checked ? [...value, option.value] : value.filter((v) => v !== option.value),
                )
              }
            />
          </View>
        );
      })}
    </View>
  );
}
