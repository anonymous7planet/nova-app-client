import { useQuery } from '@tanstack/react-query';
import { useRouter, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';
import { useAuthStore } from '@/features/auth';
import { http } from '@/shared/api/http';
import type { Displays } from '../model/types';

/** 지금 띄울 팝업·배너. 로그인 여부는 앱이 알려 준다. 실패하면 아무것도 띄우지 않는다 */
export function useDisplays() {
  const loggedIn = useAuthStore((s) => s.status === 'authenticated');
  // 글과 이미지가 언어별로 오므로 언어를 바꾸면 다시 받는다
  const { language } = useTranslation().i18n;
  return useQuery({
    queryKey: ['displays', loggedIn, language],
    queryFn: () =>
      http.get<Displays>('/api/system/v1/displays', {
        params: { site: 'NOVA_APP', loggedIn },
        skipAuth: true,
      }),
    staleTime: 5 * 60_000,
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 팝업·배너 링크 열기. 앱 화면 주소와 https 만 연다 */
export function useOpenLink() {
  const router = useRouter();
  return (linkUrl: string) => {
    if (linkUrl.startsWith('https://')) void Linking.openURL(linkUrl);
    else if (/^\/(?!\/)/.test(linkUrl)) router.push(linkUrl as Href);
  };
}
