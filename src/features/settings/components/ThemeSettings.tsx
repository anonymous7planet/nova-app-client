/** 화면 테마 고르기 (해: 밝게 / 달: 어둡게 / 휴대폰: 기기 설정 따르기). 이 기기에 저장된다. */
import { useTranslation } from 'react-i18next';
import { THEME_MODES, useThemeStore, type ThemeMode } from '@/shared/theme';
import { Icon, type IconProps } from '@/shared/ui/Icon';
import { IconChoice } from '@/shared/ui/IconChoice';

const ICONS: Record<ThemeMode, IconProps['name']> = {
  light: 'sunny-outline',
  dark: 'moon-outline',
  system: 'phone-portrait-outline',
};

export function ThemeSettings() {
  const { t } = useTranslation();
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);

  return (
    <IconChoice
      label={t('settings.theme.title')}
      options={THEME_MODES.map((value) => ({
        value,
        label: t(`settings.theme.${value}`),
        icon: (
          <Icon
            name={ICONS[value]}
            className={value === mode ? 'text-primary' : 'text-muted-foreground'}
          />
        ),
      }))}
      value={mode}
      onValueChange={setMode}
    />
  );
}
