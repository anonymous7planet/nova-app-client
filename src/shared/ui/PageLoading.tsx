/** 화면 전체 로딩 표시 */
import { View } from 'react-native';
import { Spinner } from './Spinner';

export function PageLoading() {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Spinner size="large" />
    </View>
  );
}
