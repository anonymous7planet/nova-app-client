/** 공지 내용 화면 (`/notices/{noticeId}`) */
import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { useNotice } from '@/features/support';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function NoticePage() {
  const noticeId = Number(useLocalSearchParams<{ noticeId: string }>().noticeId);
  const format = useFormatter();
  return (
    <Screen>
      <QueryView query={useNotice(noticeId)}>
        {({ title, content, publishAt }) => (
          <>
            <View className="gap-1 border-b border-border pb-4">
              <Text accessibilityRole="header" className="text-xl font-bold text-foreground">
                {title}
              </Text>
              <Text className="text-sm text-muted-foreground">{format.date(publishAt)}</Text>
            </View>
            <Text selectable className="text-base leading-7 text-foreground">
              {content}
            </Text>
          </>
        )}
      </QueryView>
    </Screen>
  );
}
