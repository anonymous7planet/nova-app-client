import { Image } from 'expo-image';

/** 받아 둔 사진을 모두 지운다. 다음에 로그인한 사람이 볼 수 없게 로그아웃할 때 부른다 */
export async function clearImageCache(): Promise<void> {
  await Promise.all([Image.clearMemoryCache(), Image.clearDiskCache()]);
}
