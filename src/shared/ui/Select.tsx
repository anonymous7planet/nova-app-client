/**
 * 선택 상자. 누르면 아래에서 목록이 올라온다.
 *
 * @example 하나: <Select label="체형" options={options} value={[v]} onValueChange={([v]) => set(v ?? '')} />
 * @example 여러 개: <Select multiple max={3} label="지역" options={cities} value={v} onValueChange={set} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import type { ChipOption } from './ChipGroup';
import { Icon } from './Icon';

export interface SelectProps {
  label: string;
  options: readonly ChipOption[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  /** 고른 것이 없을 때 문구 (없으면 "선택하세요") */
  placeholder?: string;
  multiple?: boolean;
  max?: number;
  /** "지우기" 를 둘지. 여러 개 고르는 상자는 기본으로 둔다 */
  clearable?: boolean;
  invalid?: boolean;
}

export function Select({
  label,
  options,
  value,
  onValueChange,
  placeholder,
  multiple = false,
  max = Infinity,
  clearable = multiple,
  invalid = false,
}: SelectProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const isFull = multiple && value.length >= max;
  // 목록을 아직 받지 못했으면 코드 값 대신 안내 문구를 보여 준다
  const text = options
    .filter((option) => value.includes(option.value))
    .map((option) => option.label)
    .join(', ');

  const clear = () => {
    onValueChange([]);
    if (!multiple) setIsOpen(false);
  };

  const choose = (item: string) => {
    if (!multiple) {
      onValueChange([item]);
      setIsOpen(false);
    } else {
      onValueChange(value.includes(item) ? value.filter((v) => v !== item) : [...value, item]);
    }
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: text || (placeholder ?? t('select.placeholder')) }}
        onPress={() => setIsOpen(true)}
        className={cn(
          'min-h-12 flex-row items-center gap-2 rounded-lg border border-input bg-card px-3 py-2 active:bg-muted',
          invalid && 'border-danger',
        )}
      >
        <Text className={cn('flex-1 text-base text-foreground', !text && 'text-muted-foreground')}>
          {text || (placeholder ?? t('select.placeholder'))}
        </Text>
        <Icon name="chevron-down" size={18} className="text-muted-foreground" />
      </Pressable>

      <BottomSheet title={label} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <FlatList
          data={options}
          keyExtractor={(option) => option.value}
          extraData={value}
          initialNumToRender={20}
          renderItem={({ item }) => {
            const isSelected = value.includes(item.value);
            const isDisabled = item.disabled || (isFull && !isSelected);
            return (
              <Pressable
                accessibilityRole={multiple ? 'checkbox' : 'radio'}
                accessibilityLabel={item.label}
                accessibilityState={{ checked: isSelected, disabled: isDisabled }}
                disabled={isDisabled}
                onPress={() => choose(item.value)}
                className={cn(
                  'min-h-12 flex-row items-center px-5 active:bg-muted',
                  isDisabled && 'opacity-40',
                )}
              >
                <Text
                  className={cn(
                    'flex-1 text-base text-foreground',
                    isSelected && 'font-semibold text-primary',
                  )}
                >
                  {item.label}
                </Text>
                {isSelected && <Icon name="checkmark" className="text-primary" />}
              </Pressable>
            );
          }}
        />
        {(multiple || (clearable && text !== '')) && (
          <View className="flex-row gap-2 px-5 pt-3">
            {clearable && (
              <Button variant="outline" className="flex-1" onPress={clear}>
                {t('button.clear')}
              </Button>
            )}
            {multiple && (
              <Button className="flex-1" onPress={() => setIsOpen(false)}>
                {t('button.done')}
              </Button>
            )}
          </View>
        )}
      </BottomSheet>
    </>
  );
}
