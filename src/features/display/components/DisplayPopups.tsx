/** 팝업을 받은 순서대로 하나씩 띄운다. 닫은 팝업은 앱을 다시 열 때까지 나오지 않는다 */
import { useIsFocused } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { Button } from '@/shared/ui/Button';
import { cn } from '@/shared/utils/cn';
import { useDisplays, useOpenLink } from '../hooks/useDisplays';
import { hiddenPopups } from '../model/hiddenPopups';

/** 이번에 닫은 팝업. 다른 화면에 다녀와도 다시 뜨지 않게 화면 밖에 둔다 */
const useClosedPopups = create<{ ids: number[] }>(() => ({ ids: [] }));
const close = (displayId: number) =>
  useClosedPopups.setState(({ ids }) => ({ ids: [...ids, displayId] }));

export function DisplayPopups() {
  const { t } = useTranslation('support');
  const { t: tCommon } = useTranslation();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { data } = useDisplays();
  const openLink = useOpenLink();
  const closedIds = useClosedPopups((s) => s.ids);
  const [hiddenIds] = useState(hiddenPopups.today);

  const popup = data?.popups.find(
    ({ displayId }) => !closedIds.includes(displayId) && !hiddenIds.includes(displayId),
  );
  // 다른 화면 위에 뜨지 않게, 이 화면이 보일 때만 띄운다
  if (!popup || !isFocused) return null;
  const { displayId, shape, title, content, buttonText, linkUrl } = popup;
  const isBottom = shape === 'BOTTOM_POPUP';

  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType={isBottom ? 'slide' : 'fade'}
      onRequestClose={() => close(displayId)}
    >
      <View className={cn('flex-1 bg-black/50', isBottom ? 'justify-end' : 'justify-center p-6')}>
        <View
          accessibilityViewIsModal
          className={cn(
            'max-h-[80%] w-full gap-4 self-center bg-card p-6',
            isBottom ? 'rounded-t-3xl' : 'max-w-sm rounded-3xl',
          )}
          style={isBottom && { paddingBottom: insets.bottom + 24 }}
        >
          <Text accessibilityRole="header" className="text-xl font-bold text-foreground">
            {title}
          </Text>
          {content && (
            <ScrollView className="shrink grow-0">
              <Text className="text-base leading-6 text-foreground">{content}</Text>
            </ScrollView>
          )}
          {linkUrl && (
            <Button
              onPress={() => {
                close(displayId);
                openLink(linkUrl);
              }}
            >
              {buttonText ?? t('popup.open')}
            </Button>
          )}
          <View className="flex-row justify-between">
            <Button
              variant="ghost"
              size="sm"
              onPress={() => {
                hiddenPopups.hide(displayId);
                close(displayId);
              }}
            >
              {t('popup.hideToday')}
            </Button>
            <Button variant="ghost" size="sm" onPress={() => close(displayId)}>
              {tCommon('button.close')}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}
