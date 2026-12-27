/** 가입하다 저장하지 못한 프로필. 프로필 입력 화면이 이어받는다. 앱을 끄면 사라진다 */
import type { ProfileSetupValues } from './schema';

export interface ProfileDraft {
  values: ProfileSetupValues;
  /** 저장하지 못한 이유 */
  error: unknown;
}

let current: ProfileDraft | null = null;

export const profileDraft = {
  get: () => current,
  save: (draft: ProfileDraft) => {
    current = draft;
  },
  clear: () => {
    current = null;
  },
};
