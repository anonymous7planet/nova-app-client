/** 소개팅·맞선 고르기. 고를 수 있는 서비스는 서버가 나이를 보고 정한다 */
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/shared/ui/Icon';
import { Notice } from '@/shared/ui/Notice';
import { toast } from '@/shared/ui/toast/toastStore';
import { cn } from '@/shared/utils/cn';
import { useUpdateServiceMode } from '../hooks/useAccount';
import type { ServiceMode, ServiceModeInfo } from '../model/types';

export function ServiceModeForm({ info }: { info: ServiceModeInfo }) {
  const { t } = useTranslation('member');
  const update = useUpdateServiceMode();

  const choose = (mode: ServiceMode) => {
    if (mode === info.serviceMode) return;
    update.mutate(mode, { onSuccess: () => toast.success(t('serviceMode.saved')) });
  };

  return (
    <View className="gap-3">
      <View accessibilityRole="radiogroup" className="gap-3">
        {info.selectable.map((mode) => {
          const isSelected = mode === info.serviceMode;
          return (
            <Pressable
              key={mode}
              accessibilityRole="radio"
              accessibilityLabel={t(`serviceMode.${mode}.name`)}
              accessibilityState={{ checked: isSelected, disabled: update.isPending }}
              disabled={update.isPending}
              onPress={() => choose(mode)}
              className={cn(
                'flex-row items-center gap-4 rounded-2xl border-2 border-border bg-card p-5',
                isSelected && 'border-primary bg-primary/5',
              )}
            >
              <Icon
                name={mode === 'MATCH' ? 'diamond-outline' : 'cafe-outline'}
                size={28}
                className="text-primary"
              />
              <View className="flex-1 gap-1">
                <Text className="text-lg font-semibold text-foreground">
                  {t(`serviceMode.${mode}.name`)}
                </Text>
                <Text className="text-sm text-muted-foreground">
                  {t(`serviceMode.${mode}.desc`)}
                </Text>
              </View>
              {isSelected && <Icon name="checkmark-circle" className="text-primary" />}
            </Pressable>
          );
        })}
      </View>
      <Notice items={[t('serviceMode.notice')]} />
    </View>
  );
}
