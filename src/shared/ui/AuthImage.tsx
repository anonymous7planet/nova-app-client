/**
 * 로그인 토큰을 함께 보내야 보이는 사진 (프로필·채팅·문의 첨부)
 *
 * - `url` 은 서버가 준 주소를 그대로 넣는다.
 * - 같은 주소는 한 번만 받는다. 토큰이 바뀌어도 다시 받지 않게 주소만 저장 이름으로 쓴다.
 * - 저장된 사진은 로그아웃하면 지운다 (`clearImageCache`).
 *
 * @example <AuthImage url={member.mainImage?.url} label="별빛여행자 사진" className="h-20 w-20" />
 */
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';
import { useState } from 'react';
import { View } from 'react-native';
import { getProtectedSource } from '@/shared/files';
import { cn } from '@/shared/utils/cn';
import { Icon, type IconProps } from './Icon';

const StyledImage = cssInterop(Image, { className: 'style' });

export interface AuthImageProps {
  /** 없으면 기본 그림을 보여 준다 */
  url: string | null | undefined;
  /** 화면 낭독기가 읽을 설명 */
  label: string;
  className?: string;
  contentFit?: 'cover' | 'contain';
  fallbackIcon?: IconProps['name'];
}

export function AuthImage({
  url,
  label,
  className,
  contentFit = 'cover',
  fallbackIcon = 'person',
}: AuthImageProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const { data: source, isError } = useQuery({
    queryKey: ['protected-source', url],
    queryFn: () => getProtectedSource(url!),
    enabled: !!url,
    // 화면에 새로 나올 때마다 지금 토큰으로 만든다
    gcTime: 0,
    staleTime: Infinity,
    meta: { skipGlobalErrorHandler: true },
  });
  const hasFailed = !url || isError || failedUrl === url;

  return (
    <View className={cn('items-center justify-center overflow-hidden bg-muted', className)}>
      {hasFailed ? (
        <View accessible accessibilityRole="image" accessibilityLabel={label}>
          <Icon name={fallbackIcon} size={28} className="text-muted-foreground" />
        </View>
      ) : (
        source && (
          <StyledImage
            source={{ ...source, cacheKey: url }}
            cachePolicy="memory-disk"
            contentFit={contentFit}
            transition={150}
            accessibilityLabel={label}
            onError={() => setFailedUrl(url)}
            className="h-full w-full"
          />
        )
      )}
    </View>
  );
}
