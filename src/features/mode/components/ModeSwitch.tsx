import { useTranslation } from 'react-i18next';
import { MEMBER_MODES, type MemberMode } from '@/shared/api/codes';
import { SegmentedTabs } from '@/shared/ui/SegmentedTabs';
import { selectMode } from '../model/selectedMode';

export interface ModeSwitchProps {
  mode: MemberMode;
  /** 보고 있지 않은 모드에 새 요청이나 안 읽은 대화가 있는지 */
  hasNewInOther: boolean;
}

/** 친구찾기 / 소개팅·맞선 전환. 고른 모드는 친구와 채팅 화면에 함께 적용된다 */
export function ModeSwitch({ mode, hasNewInOther }: ModeSwitchProps) {
  const { t } = useTranslation('member');
  return (
    <SegmentedTabs
      value={mode}
      onValueChange={selectMode}
      tabs={MEMBER_MODES.map((value) => ({
        value,
        label: t(`mode.${value}.name`),
        dotLabel: value !== mode && hasNewInOther ? t('mode.hasNew') : undefined,
      }))}
    />
  );
}
