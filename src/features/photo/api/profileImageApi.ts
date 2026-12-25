/** 내 프로필 사진 API (nova-api `ProfileImageController`) */
import { http } from '@/shared/api/http';
import { appendFile, type PickedFile } from '@/shared/files';
import type { ProfileImage } from '../model/profileImage';

const MINE = '/api/auth/v1/members/me/profile-images';
/** 사진 다섯 장은 느린 연결에서 기본 제한 시간을 넘을 수 있다 */
const UPLOAD_TIMEOUT_MS = 120_000;

export const profileImageApi = {
  list: () => http.get<ProfileImage[]>(MINE),
  /** 전체 교체. 하나라도 잘못되면 아무것도 바뀌지 않는다 */
  replace: (files: readonly PickedFile[]) => {
    const form = new FormData();
    files.forEach((file) => appendFile(form, 'files', file));
    return http.put<ProfileImage[]>(MINE, form, { timeout: UPLOAD_TIMEOUT_MS });
  },
};
