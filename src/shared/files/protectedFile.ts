/**
 * 로그인해야 볼 수 있는 파일(프로필·채팅 사진, 문의 첨부)의 주소와 헤더
 *
 * 서버가 준 주소(`/api/...`)를 그대로 넣는다. 직접 만들지 않는다.
 *
 * @example const { uri, headers } = await getProtectedSource(image.url);
 */
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { buildCommonHeaders, HEADER } from '@/shared/api/headers';
import { refreshTokens } from '@/shared/auth/tokenRefresher';
import { tokenStore } from '@/shared/auth/tokenStore';
import { env } from '@/shared/config/env';

export interface ProtectedSource {
  uri: string;
  headers: Record<string, string>;
}

/** 토큰이 곧 만료되면 먼저 재발급받는다. 파일 요청은 axios 를 거치지 않아 자동 재발급이 안 되기 때문이다 */
export async function getProtectedSource(url: string): Promise<ProtectedSource> {
  // 우리 서버가 아닌 주소에는 토큰을 보내지 않는다
  if (!url.startsWith('/') || url.startsWith('//')) return { uri: url, headers: {} };
  if (tokenStore.isAccessTokenExpiringSoon() && tokenStore.getRefreshToken()) await refreshTokens();
  const token = tokenStore.getAccessToken();
  return {
    uri: `${env.apiBaseUrl}${url}`,
    headers: {
      ...buildCommonHeaders(),
      ...(token ? { [HEADER.AUTHORIZATION]: `Bearer ${token}` } : {}),
    },
  };
}

/** 파일 이름에 폴더 구분자 같은 글자가 있으면 다른 위치에 저장될 수 있어 `_` 로 바꾼다 */
export function toSafeFileName(name: string): string {
  // oxlint-disable-next-line no-control-regex
  const safe = name.replaceAll(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+/, '');
  return safe || 'file';
}

/** 파일을 내려받아 저장·열기 창(공유 창)을 띄운다 */
export async function downloadProtectedFile(url: string, fileName: string): Promise<void> {
  const { uri, headers } = await getProtectedSource(url);
  const name = toSafeFileName(fileName);

  if (Platform.OS === 'web') {
    const response = await fetch(uri, { headers });
    if (!response.ok) throw new Error(`파일을 받지 못했습니다 (${response.status})`);
    const objectUrl = URL.createObjectURL(await response.blob());
    Object.assign(document.createElement('a'), { href: objectUrl, download: name }).click();
    URL.revokeObjectURL(objectUrl);
    return;
  }

  const folder = new Directory(Paths.cache, 'downloads');
  folder.create({ intermediates: true, idempotent: true });
  const file = await File.downloadFileAsync(uri, new File(folder, name), {
    headers,
    idempotent: true,
  });
  await Sharing.shareAsync(file.uri);
}
