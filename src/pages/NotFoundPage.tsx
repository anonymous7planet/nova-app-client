/** 없는 주소로 들어왔을 때 (잘못된 앱 링크 등) */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Screen centered>
      <Text
        accessibilityRole="header"
        className="text-center text-xl font-semibold text-foreground"
      >
        {t('error.notFound')}
      </Text>
      <Button onPress={() => router.replace('/')}>{t('button.goHome')}</Button>
    </Screen>
  );
}
