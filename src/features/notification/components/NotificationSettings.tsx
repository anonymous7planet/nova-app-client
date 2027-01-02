/** 알림 종류별 스위치. 누르면 바로 저장한다 */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { QueryView } from '@/shared/ui/QueryView';
import { SwitchRow } from '@/shared/ui/SwitchRow';
import { useNotificationSettings, useUpdateNotificationSettings } from '../hooks/useNotifications';
import type { NotificationSettingsValue } from '../model/types';

const KINDS = ['meeting', 'friendChat', 'introduction', 'notice'] as const;

export function NotificationSettings() {
  const query = useNotificationSettings();
  return <QueryView query={query}>{(settings) => <SettingRows settings={settings} />}</QueryView>;
}

function SettingRows({ settings }: { settings: NotificationSettingsValue }) {
  const { t } = useTranslation();
  const update = useUpdateNotificationSettings();
  // 저장하는 동안에는 보낸 값을 보여 준다. 실패하면 원래 값으로 돌아간다
  const shown = update.isPending ? update.variables : settings;

  return (
    <View className="gap-2">
      {KINDS.map((kind) => (
        <SwitchRow
          key={kind}
          label={t(`settings.notifications.${kind}`)}
          value={shown[kind]}
          disabled={update.isPending}
          onValueChange={(value) => update.mutate({ ...shown, [kind]: value })}
        />
      ))}
    </View>
  );
}
