/**
 * 프로필 사진 규칙 (nova-api `ProfileImageController`)
 *
 * - 1~5장(소개팅/맞선을 켠 회원은 3~5장)을 한 번에 보내 **전체 교체**한다. 보낸 순서가 노출 순서이고 첫 장이 대표 사진이다.
 * - 증명사진은 최대 1장이고, 소개팅/맞선을 켠 회원은 꼭 있어야 한다. 대표 사진이 아니어도 된다.
 */
import type { YesNo } from '@/shared/api/codes';
import { MAX_FILE_BYTES, PHOTO_TYPES, type PickedFile } from '@/shared/files';

export const PROFILE_IMAGE_MAX = 5;

/** 올려야 하는 최소 장수 */
export const minProfileImages = (isDatingEnabled: boolean) => (isDatingEnabled ? 3 : 1);

/** 서버가 주는 내 사진 한 장 */
export interface ProfileImage {
  imageId: number;
  sortOrder: number;
  /** 대표 사진이면 `Y` (첫 장) */
  isMain: YesNo;
  isIdPhoto: YesNo;
  /** 볼 때도 로그인 토큰이 필요하다 → `AuthImage` */
  url: string;
}

/** 번역 키 `auth:photo.error.*` */
export type ProfileImageError = 'count' | 'type' | 'size' | 'idPhoto';

/** 고른 사진들이 규칙에 맞는지 검사한다. 맞으면 null */
export function validateProfileImages(
  files: readonly PickedFile[],
  min: number,
): ProfileImageError | null {
  if (files.some((file) => !PHOTO_TYPES.includes(file.type))) return 'type';
  if (files.some((file) => file.size > MAX_FILE_BYTES)) return 'size';
  if (files.length < min || files.length > PROFILE_IMAGE_MAX) return 'count';
  return null;
}

/**
 * 목록에서 한 칸을 앞이나 뒤로 옮긴다. 끝이면 그대로 둔다.
 *
 * @example moveItem(['a', 'b', 'c'], 2, -1) // ['a', 'c', 'b']
 */
export function moveItem<T>(items: readonly T[], index: number, offset: -1 | 1): T[] {
  const next = [...items];
  const target = index + offset;
  if (target < 0 || target >= items.length) return next;
  [next[index], next[target]] = [next[target]!, next[index]!];
  return next;
}
