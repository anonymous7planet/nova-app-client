/**
 * 오류 화면 (`/error`)
 *
 * 서버 오류의 displayType 이 PAGE 일 때 이동한다. 문의 번호(traceId)는 길게 눌러 복사할 수 있다.
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';

export default function ErrorPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { message, traceId } = useLocalSearchParams<{ message?: string; traceId?: string }>();

  return (
    <Screen centered>
      <Text role="alert" className="text-center text-base text-foreground">
        {message || t('error.unknown')}
      </Text>
      {traceId && (
        <Text selectable className="text-center text-sm text-muted-foreground">
          {t('error.traceId', { traceId })}
        </Text>
      )}
      <Button onPress={() => router.dismissTo('/')}>{t('button.goHome')}</Button>
    </Screen>
  );
}
