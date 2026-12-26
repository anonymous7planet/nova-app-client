/** 이상형 묶음 목록과 모두 "상관없음" 으로 바꾸기 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { YesNoCode, type YesNo } from '@/shared/api/codes';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { CodeNames } from '@/shared/ui/CodeNames';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import type { IconProps } from '@/shared/ui/Icon';
import { Notice } from '@/shared/ui/Notice';
import { SummaryItem } from '@/shared/ui/SummaryItem';
import { toast } from '@/shared/ui/toast/toastStore';
import { useClearPreference } from '../hooks/useAccount';
import {
  PREFERENCE_CODES,
  preferenceFieldsOf,
  preferenceGroupName,
  preferenceGroupsOf,
  type PreferenceGroup,
} from '../model/preference';
import type { Preference, ServiceMode } from '../model/types';

const ICONS: Record<PreferenceGroup, IconProps['name']> = {
  basic: 'options-outline',
  hobby: 'color-palette-outline',
  appearance: 'body-outline',
  career: 'briefcase-outline',
  lifestyle: 'cafe-outline',
  family: 'home-outline',
};

export interface PreferenceGroupListProps {
  preference: Preference;
  service: ServiceMode | null;
  /** 소개팅/맞선에 이상형이 필요한데 아직 한 번도 저장하지 않음 */
  isRequired: boolean;
  onOpen: (group: PreferenceGroup) => void;
  onCleared: () => void;
}

export function PreferenceGroupList({
  preference,
  service,
  isRequired,
  onOpen,
  onCleared,
}: PreferenceGroupListProps) {
  const { t } = useTranslation('member');
  const clear = useClearPreference();
  const summarize = useSummarize(preference);

  const confirmClear = async () => {
    const isConfirmed = await dialog.confirm({
      title: t('preference.clearConfirm.title'),
      message: t('preference.clearConfirm.message'),
    });
    if (!isConfirmed) return;
    clear.mutate(undefined, {
      onSuccess: () => {
        toast.success(t('preference.saved'));
        onCleared();
      },
    });
  };

  return (
    <View className="gap-4">
      {isRequired && <Notice tone="warning" items={[t('preference.required')]} />}
      <Notice items={[t('preference.notice'), t('preference.applyNotice')]} />
      <Card className="px-5 py-2">
        {preferenceGroupsOf(service).map((group) => (
          <SummaryItem
            key={group}
            icon={ICONS[group]}
            title={t(`preference.group.${preferenceGroupName(group, service)}`)}
            values={preferenceFieldsOf(group, service).map(summarize)}
            emptyText={t('preference.any')}
            onPress={() => onOpen(group)}
          />
        ))}
      </Card>
      <Button variant="outline" loading={clear.isPending} onPress={() => void confirmClear()}>
        {t('preference.clear')}
      </Button>
    </View>
  );
}

/** 조건 하나를 짧은 글로 바꾼다. 정하지 않았으면 null */
function useSummarize(preference: Preference) {
  const { t } = useTranslation('member');
  const { t: tCommon } = useTranslation();
  const range = (min: number | null, max: number | null, key: 'age' | 'height') =>
    min == null && max == null
      ? null
      : t(`preference.range.${key}`, { range: `${min ?? ''}~${max ?? ''}` });
  const yesNo = (name: 'smoker' | 'drinker' | 'hasChildren', value: YesNo | null) => {
    const item = YesNoCode.fromCode(value);
    return item ? `${t(`preference.field.${name}`)} ${tCommon(item.labelKey)}` : null;
  };

  return (name: keyof Preference): ReactNode => {
    switch (name) {
      // 최소와 최대는 하나로 보여 준다
      case 'minAge':
        return range(preference.minAge, preference.maxAge, 'age');
      case 'minHeight':
        return range(preference.minHeight, preference.maxHeight, 'height');
      case 'maxAge':
      case 'maxHeight':
        return null;
      case 'cities':
        return (preference.cities ?? []).join(', ');
      case 'smoker':
      case 'drinker':
      case 'hasChildren':
        return yesNo(name, preference[name]);
      default: {
        const codes = preference[name] ?? [];
        return codes.length > 0 ? (
          <CodeNames enumName={PREFERENCE_CODES[name]} codes={codes} />
        ) : null;
      }
    }
  };
}
