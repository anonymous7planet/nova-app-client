/** 비밀번호 찾기 요청 타입 (nova-api `PasswordResetDto`) */

/** 비밀번호 찾기 인증번호 요청 (서버 `PasswordResetDto.CodeRequest`) */
export interface PasswordResetCodeRequest {
  email: string;
}

/** 새 비밀번호 저장 요청 (서버 `PasswordResetDto.ResetRequest`) */
export interface PasswordResetRequest {
  /** 인증번호를 받은 이메일 */
  email: string;
  /** 메일로 받은 숫자 6자리 */
  code: string;
  newPassword: string;
  newPasswordConfirm: string;
}
