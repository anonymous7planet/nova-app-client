/**
 * 홈 화면 (`/`, 로그인 필요)
 *
 * 임시 첫 화면이다. 실제 홈 기능이 정해지면 이 파일을 바꾼다.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useAuthStore } from '@/features/auth';
import { useFormatter } from '@/shared/hooks';
import { Icon } from '@/shared/ui/Icon';
import { Screen } from '@/shared/ui/Screen';

export default function HomePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const format = useFormatter();
  // 렌더 함수 안에서 new Date() 를 바로 부르면 그릴 때마다 값이 달라지므로 처음 한 번만 만든다
  const [today] = useState(() => new Date());

  return (
    <Screen>
      <View className="rounded-xl bg-primary p-5">
        <Text className="text-sm text-primary-foreground">
          {t('home.today')} · {format.date(today)}
        </Text>
        <Text
          accessibilityRole="header"
          className="mt-1 text-2xl font-bold text-primary-foreground"
        >
          {t('home.welcome', { name: user?.name })}
        </Text>
        <Text className="mt-1 text-sm text-primary-foreground">{t('home.subtitle')}</Text>
      </View>

      <Text accessibilityRole="header" className="text-sm font-semibold text-muted-foreground">
        {t('home.shortcut')}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/me')}
        className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4 active:bg-muted"
      >
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">{t('nav.me')}</Text>
          <Text className="text-sm text-muted-foreground">{t('home.meDesc')}</Text>
        </View>
        <Icon name="chevron-forward" size={20} className="text-primary" />
      </Pressable>
    </Screen>
  );
}
