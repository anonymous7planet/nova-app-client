/**
 * 토스트를 화면 위쪽에 그리는 컴포넌트. 앱에 한 번만 둔다 (`AppProviders`). 누르면 바로 사라진다.
 */
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/shared/utils/cn';
import { Icon } from '../Icon';
import { useToastStore } from './toastStore';

export function ToastHost() {
  const insets = useSafeAreaInsets();
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <View
      // 토스트가 없는 자리는 아래 화면이 눌리게 한다
      pointerEvents="box-none"
      className="absolute inset-x-0 top-0 items-center gap-2 px-4"
      style={{ paddingTop: insets.top + 8 }}
    >
      {toasts.map(({ id, type, message, description }) => (
        <Pressable
          key={id}
          role="alert"
          accessibilityLiveRegion="polite"
          onPress={() => dismiss(id)}
          className="w-full max-w-md flex-row items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-lg"
        >
          <Icon
            name={type === 'error' ? 'alert-circle' : 'checkmark-circle'}
            className={cn(type === 'error' ? 'text-danger' : 'text-success')}
          />
          <View className="flex-1">
            <Text className="text-sm font-medium text-foreground">{message}</Text>
            {description && (
              <Text className="mt-0.5 text-xs text-muted-foreground">{description}</Text>
            )}
          </View>
        </Pressable>
      ))}
    </View>
  );
}
