/**
 * 친구찾기와 소개팅/맞선을 켜고 끈다. 둘 중 하나는 켜 두어야 한다.
 *
 * 소개팅과 맞선 중 무엇을 고를 수 있는지는 서버가 나이를 보고 정한다. 둘 다 되는 나이면 골라야 켜진다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { Icon } from '@/shared/ui/Icon';
import { Notice } from '@/shared/ui/Notice';
import { SwitchRow } from '@/shared/ui/SwitchRow';
import { toast } from '@/shared/ui/toast/toastStore';
import { cn } from '@/shared/utils/cn';
import { useChangeMode } from '../hooks/useAccount';
import type { MemberMode, Modes, ServiceMode } from '../model/types';

export function ModeForm({ modes }: { modes: Modes }) {
  const { t } = useTranslation('member');
  const change = useChangeMode();
  /** 켜기를 눌렀지만 소개팅·맞선을 아직 고르지 않음 */
  const [isChoosing, setIsChoosing] = useState(false);
  const { friendEnabled, datingEnabled, datingAvailable, serviceMode, selectable } = modes;
  const canChoose = selectable.length > 1;

  const turnOn = (mode: MemberMode, selected?: ServiceMode) =>
    change.mutate(
      { mode, enabled: true, serviceMode: selected },
      {
        onSuccess: () => {
          setIsChoosing(false);
          toast.success(t('mode.saved'));
        },
      },
    );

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
    if (isOn && canChoose) setIsChoosing(true);
    else if (isOn) turnOn('DATING');
    else if (isChoosing) setIsChoosing(false);
    else void turnOff('DATING');
  };

  // 하나뿐이면 어느 서비스가 켜지는지 알려 준다
  const datingDescription = canChoose
    ? t('mode.DATING.desc')
    : t('mode.DATING.only', { service: t(`serviceMode.${serviceMode}.name`) });

  return (
    <View className="gap-4">
      <Card className="px-5 py-3">
        <SwitchRow
          label={t('mode.FRIEND.name')}
          description={t('mode.FRIEND.desc')}
          value={friendEnabled}
          disabled={change.isPending}
          onValueChange={(isOn) => (isOn ? turnOn('FRIEND') : void turnOff('FRIEND'))}
        />
      </Card>
      <Card className="gap-3 px-5 py-3">
        <SwitchRow
          label={t('mode.DATING.name')}
          description={datingAvailable ? datingDescription : t('mode.DATING.unavailable')}
          value={datingEnabled || isChoosing}
          // 켜진 채 성별이 바뀌었어도 끌 수는 있어야 한다
          disabled={change.isPending || (!datingAvailable && !datingEnabled)}
          onValueChange={toggleDating}
        />
        {canChoose && (datingEnabled || isChoosing) && (
          <>
            {!datingEnabled && (
              <Text className="text-sm font-semibold text-primary">{t('mode.choose')}</Text>
            )}
            <ServiceModeOptions
              options={selectable}
              selected={datingEnabled ? serviceMode : null}
              disabled={change.isPending}
              onSelect={(selected) => turnOn('DATING', selected)}
            />
          </>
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
