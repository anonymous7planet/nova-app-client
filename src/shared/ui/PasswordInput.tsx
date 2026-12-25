/**
 * 비밀번호 입력칸 + 보기/숨기기 버튼 (눈 모양)
 *
 * @example <PasswordInput autoComplete="current-password" {...field} onChangeText={onChange} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { cn } from '@/shared/utils/cn';
import { Icon } from './Icon';
import { Input, type InputProps } from './Input';

export type PasswordInputProps = Omit<InputProps, 'secureTextEntry'>;

export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View className="justify-center">
      <Input
        {...props}
        secureTextEntry={!isVisible}
        autoCapitalize="none"
        autoCorrect={false}
        className={cn('pr-12', className)}
      />
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={t('password.show')}
        accessibilityState={{ checked: isVisible }}
        onPress={() => setIsVisible((visible) => !visible)}
        className="absolute right-0 h-12 w-12 items-center justify-center"
      >
        <Icon
          name={isVisible ? 'eye-off-outline' : 'eye-outline'}
          size={20}
          className="text-muted-foreground"
        />
      </Pressable>
    </View>
  );
}
