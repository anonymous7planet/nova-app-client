/**
 * 불러오기 실패 안내 + "다시 시도" 버튼
 *
 * @example if (isError) return <ErrorState onRetry={() => void refetch()} />;
 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Button } from './Button';

export interface ErrorStateProps {
  /** 안내 문구 (없으면 "정보를 불러오지 못했습니다.") */
  message?: string;
  /** "다시 시도" 를 눌렀을 때. 없으면 버튼을 숨긴다 */
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <View className="items-center gap-3 rounded-xl border border-border bg-card p-6">
      <Text role="alert" className="text-center text-sm text-muted-foreground">
        {message ?? t('state.loadFailed')}
      </Text>
      {onRetry && (
        <Button variant="outline" size="sm" onPress={onRetry}>
          {t('button.retry')}
        </Button>
      )}
    </View>
  );
}
