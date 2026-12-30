/** 내 프로필 사진 API (nova-api `ProfileImageController`) */
import { http } from '@/shared/api/http';
import { appendFile, type PickedFile } from '@/shared/files';
import type { ProfileImage } from '../model/profileImage';

export interface ProfileImageUpload {
  files: readonly PickedFile[];
  /** 증명사진을 정하지 않았으면 null */
  idPhotoOrder: number | null;
}

const MINE = '/api/member/v1/members/me/profile-images';
/** 사진 다섯 장은 느린 연결에서 기본 제한 시간을 넘을 수 있다 */
const UPLOAD_TIMEOUT_MS = 120_000;

export const profileImageApi = {
  list: () => http.get<ProfileImage[]>(MINE),
  /** 전체 교체. 하나라도 잘못되면 아무것도 바뀌지 않는다. 증명사진은 몇 번째인지(1부터) 알린다 */
  replace: ({ files, idPhotoOrder }: ProfileImageUpload) => {
    const form = new FormData();
    files.forEach((file) => appendFile(form, 'files', file));
    if (idPhotoOrder !== null) form.append('idPhotoOrder', String(idPhotoOrder));
    return http.put<ProfileImage[]>(MINE, form, { timeout: UPLOAD_TIMEOUT_MS });
  },
  /** 이미 올린 사진을 증명사진으로 정한다. 전에 정한 사진은 풀린다 */
  setIdPhoto: (imageId: number) => http.put<ProfileImage[]>(`${MINE}/${imageId}/id-photo`),
};
