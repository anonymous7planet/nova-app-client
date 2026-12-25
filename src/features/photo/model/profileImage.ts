/**
 * 프로필 사진 규칙 (nova-api `ProfileImageController`)
 *
 * 3~5장을 한 번에 보내 **전체 교체**한다. 보낸 순서가 노출 순서이고 첫 장이 대표 사진이다.
 */
import type { YesNo } from '@/shared/api/codes';
import { MAX_FILE_BYTES, PHOTO_TYPES, type PickedFile } from '@/shared/files';

export const PROFILE_IMAGE_RULE = { min: 3, max: 5 } as const;

/** 서버가 주는 내 사진 한 장 */
export interface ProfileImage {
  imageId: number;
  sortOrder: number;
  /** 대표 사진이면 `Y` (첫 장) */
  isMain: YesNo;
  /** 볼 때도 로그인 토큰이 필요하다 → `AuthImage` */
  url: string;
}

/** 번역 키 `auth:photo.error.*` */
export type ProfileImageError = 'count' | 'type' | 'size';

/** 고른 사진들이 규칙에 맞는지 검사한다. 맞으면 null */
export function validateProfileImages(files: readonly PickedFile[]): ProfileImageError | null {
  if (files.some((file) => !PHOTO_TYPES.includes(file.type))) return 'type';
  if (files.some((file) => file.size > MAX_FILE_BYTES)) return 'size';
  if (files.length < PROFILE_IMAGE_RULE.min || files.length > PROFILE_IMAGE_RULE.max) {
    return 'count';
  }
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
