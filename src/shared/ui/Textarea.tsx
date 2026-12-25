/** 여러 줄 입력칸. `maxLength` 를 주면 오른쪽 아래에 글자 수를 보여 준다 */
import { Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';
import { Input, type InputProps } from './Input';

export function Textarea({ className, maxLength, value, ...props }: InputProps) {
  return (
    <View className="gap-1">
      <Input
        {...props}
        value={value}
        maxLength={maxLength}
        multiline
        textAlignVertical="top"
        className={cn('h-32 py-3', className)}
      />
      {maxLength && (
        <Text className="self-end text-xs text-muted-foreground">
          {value?.length ?? 0}/{maxLength}
        </Text>
      )}
    </View>
  );
}
