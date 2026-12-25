/**
 * 로딩 스피너. 색은 글자색 클래스로 바꾼다.
 *
 * @example <Spinner /> <Spinner size="small" className="text-danger" />
 */
import { ActivityIndicator, type ActivityIndicatorProps } from 'react-native';
import { cn } from '@/shared/utils/cn';

export function Spinner({ className, ...props }: ActivityIndicatorProps) {
  return <ActivityIndicator className={cn('text-primary', className)} {...props} />;
}
