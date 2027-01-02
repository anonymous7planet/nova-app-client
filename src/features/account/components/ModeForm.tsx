/**
 * 친구찾기와 소개팅/맞선을 켜고 끈다. 둘 중 하나는 켜 두어야 한다.
 *
 * 소개팅과 맞선 중 무엇을 고를 수 있는지는 서버가 나이를 보고 정한다. 둘 다 되는 나이면 골라야 켜진다.
 * 필수 항목이 모자라면 켜지 않고, 무엇을 채워야 하는지 보여 준다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import type { MemberMode } from '@/shared/api/codes';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { Icon } from '@/shared/ui/Icon';
import { Notice } from '@/shared/ui/Notice';
import { SwitchRow } from '@/shared/ui/SwitchRow';
import { toast } from '@/shared/ui/toast/toastStore';
import { cn } from '@/shared/utils/cn';
import { ACCOUNT_ERROR } from '../api/accountApi';
import { useChangeMode, useDatingApplication, useMatchApplication } from '../hooks/useAccount';
import { missingItemsOf, type RequiredPlace } from '../model/modes';
import type { Modes, ServiceMode } from '../model/types';
import { DatingApplicationCard } from './DatingApplicationCard';
import { MatchApplicationNotice } from './MatchApplicationNotice';
import { RequiredItems } from './RequiredItems';

export interface ModeFormProps {
  modes: Modes;
  /** 모자란 항목을 채우는 화면 열기 */
  onOpen: (place: RequiredPlace, service: ServiceMode) => void;
}

export function ModeForm({ modes, onOpen }: ModeFormProps) {
  const { t } = useTranslation('member');
  const change = useChangeMode();
  /** 켜기를 눌렀지만 소개팅·맞선을 아직 고르지 않음 */
  const [isChoosing, setIsChoosing] = useState(false);
  /** 켜거나 바꾸려 했지만 항목이 모자라 못 한 서비스 */
  const [blocked, setBlocked] = useState<ServiceMode | null>(null);
  const { friendEnabled, datingEnabled, datingAvailable, serviceMode, selectable } = modes;
  const canChoose = selectable.length > 1;
  /** 소개팅을 켜려 했지만 먼저 신청해야 함 */
  const [isApplying, setIsApplying] = useState(false);
  const application = useDatingApplication(
    datingAvailable && !datingEnabled && selectable.includes('DATE'),
  ).data;
  /** 맞선을 켜려 했지만 승인이 없음 */
  const [isMatchClosed, setIsMatchClosed] = useState(false);
  const isOnMatch = datingEnabled && serviceMode === 'MATCH';
  const matchApplication = useMatchApplication(
    datingAvailable && !isOnMatch && selectable.includes('MATCH'),
  ).data;

  const turnOnFriend = () =>
    change.mutate(
      { mode: 'FRIEND', enabled: true },
      { onSuccess: () => toast.success(t('mode.saved')) },
    );

  const turnOnDating = (selected: ServiceMode) => {
    setIsChoosing(false);
    const needsMatch = selected === 'MATCH' && !isOnMatch;
    setIsMatchClosed(needsMatch && matchApplication?.approved === false);
    if (needsMatch && matchApplication?.approved === false) {
      setBlocked(null);
      setIsApplying(false);
      return;
    }
    if (missingItemsOf(modes, selected).length > 0) {
      setBlocked(selected);
      return;
    }
    setBlocked(null);
    const needsApplication = selected === 'DATE' && !datingEnabled;
    setIsApplying(needsApplication && application?.approved === false);
    if (needsApplication && application?.approved === false) return;
    change.mutate(
      { mode: 'DATING', enabled: true, serviceMode: selected },
      {
        onSuccess: () => toast.success(t('mode.saved')),
        // 그사이 항목이 비었을 수 있다. 다시 받은 내 모드로 모자란 항목을 보여 준다
        onError: (error) => {
          if (isNovaApiError(error) && error.code === ACCOUNT_ERROR.DATING_ITEMS_MISSING) {
            setBlocked(selected);
          }
          // 신청 상태를 받기 전에 눌렀다. 신청 안내를 보여 준다
          if (isNovaApiError(error) && error.code === ACCOUNT_ERROR.DATING_APPLICATION_REQUIRED) {
            setIsApplying(true);
          }
          if (isNovaApiError(error) && error.code === ACCOUNT_ERROR.MATCH_APPLICATION_REQUIRED) {
            setIsMatchClosed(true);
          }
        },
      },
    );
  };

  const turnOff = async (mode: MemberMode) => {
    if (!friendEnabled || !datingEnabled) {
      await dialog.alert({ title: t('mode.keepOne.title'), message: t('mode.keepOne.message') });
      return;
    }
    const isConfirmed = await dialog.confirm({
      title: t('mode.offConfirm.title', { mode: t(`mode.${mode}.name`) }),
      message: t('mode.offConfirm.message'),
      confirmText: t('mode.offConfirm.confirm'),
    });
    if (!isConfirmed) return;
    change.mutate({ mode, enabled: false }, { onSuccess: () => toast.success(t('mode.saved')) });
  };

  const toggleDating = (isOn: boolean) => {
    setBlocked(null);
    setIsApplying(false);
    setIsMatchClosed(false);
    if (isOn && canChoose) setIsChoosing(true);
    else if (isOn) turnOnDating(serviceMode);
    // 아직 켜지 않았으면 고르던 것만 접는다
    else if (!datingEnabled) setIsChoosing(false);
    else void turnOff('DATING');
  };

  // 심사 중이거나 반려됐으면 스위치를 누르지 않아도 상태를 보여 준다
  const showApplication =
    !datingEnabled &&
    !!application &&
    !application.approved &&
    (isApplying || application.status === 'WAITING' || application.status === 'REJECTED');

  const checkItems = () => {
    const isReady = missingItemsOf(modes, 'DATE').length === 0;
    if (!isReady) setBlocked('DATE');
    return isReady;
  };

  // 하나뿐이면 어느 서비스가 켜지는지 알려 준다
  const datingDescription = canChoose
    ? t('mode.DATING.desc')
    : t('mode.DATING.only', { service: t(`serviceMode.${serviceMode}.name`) });

  // 바꾸려던 서비스가 먼저다. 없으면 이미 켠 서비스의 모자란 항목을 보여 준다
  const target = blocked ?? (datingEnabled ? serviceMode : null);
  const missing = target ? missingItemsOf(modes, target) : [];
  const isPaused = datingEnabled && target === serviceMode;

  return (
    <View className="gap-4">
      <Card className="px-5 py-3">
        <SwitchRow
          label={t('mode.FRIEND.name')}
          description={t('mode.FRIEND.desc')}
          value={friendEnabled}
          disabled={change.isPending}
          onValueChange={(isOn) => (isOn ? turnOnFriend() : void turnOff('FRIEND'))}
        />
      </Card>
      <Card className="gap-3 px-5 py-3">
        <SwitchRow
          label={t('mode.DATING.name')}
          description={datingAvailable ? datingDescription : t('mode.DATING.unavailable')}
          value={datingEnabled || isChoosing || isApplying || isMatchClosed}
          // 켜진 채 성별이 바뀌었어도 끌 수는 있어야 한다
          disabled={change.isPending || (!datingAvailable && !datingEnabled)}
          onValueChange={toggleDating}
        />
        {canChoose && (datingEnabled || isChoosing || isApplying || isMatchClosed) && (
          <>
            {!datingEnabled && (
              <Text className="text-sm font-semibold text-primary">{t('mode.choose')}</Text>
            )}
            <ServiceModeOptions
              options={selectable}
              selected={
                datingEnabled ? serviceMode : isMatchClosed ? 'MATCH' : isApplying ? 'DATE' : null
              }
              disabled={change.isPending}
              onSelect={turnOnDating}
            />
          </>
        )}
        {showApplication && (
          <DatingApplicationCard
            application={application}
            canChoose={canChoose}
            onBeforeRequest={checkItems}
          />
        )}
        {!isOnMatch &&
          (isMatchClosed ||
            matchApplication?.status === 'WAITING' ||
            matchApplication?.status === 'REJECTED') && (
            <MatchApplicationNotice application={matchApplication} />
          )}
        {target && missing.length > 0 && (
          <RequiredItems
            title={
              isPaused
                ? t('mode.required.paused')
                : t('mode.required.title', { service: t(`serviceMode.${target}.name`) })
            }
            codes={missing}
            onOpen={(place) => onOpen(place, target)}
          />
        )}
      </Card>
      <Notice items={[t('serviceMode.notice')]} />
    </View>
  );
}

interface ServiceModeOptionsProps {
  options: readonly ServiceMode[];
  selected: ServiceMode | null;
  disabled: boolean;
  onSelect: (mode: ServiceMode) => void;
}

function ServiceModeOptions({ options, selected, disabled, onSelect }: ServiceModeOptionsProps) {
  const { t } = useTranslation('member');
  return (
    <View accessibilityRole="radiogroup" className="gap-3 pb-2">
      {options.map((mode) => {
        const isSelected = mode === selected;
        return (
          <Pressable
            key={mode}
            accessibilityRole="radio"
            accessibilityLabel={t(`serviceMode.${mode}.name`)}
            accessibilityState={{ checked: isSelected, disabled }}
            disabled={disabled}
            onPress={() => !isSelected && onSelect(mode)}
            className={cn(
              'flex-row items-center gap-4 rounded-2xl border-2 border-border bg-card p-4',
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
              <Text className="text-sm text-muted-foreground">{t(`serviceMode.${mode}.desc`)}</Text>
            </View>
            {isSelected && <Icon name="checkmark-circle" className="text-primary" />}
          </Pressable>
        );
      })}
    </View>
  );
}
