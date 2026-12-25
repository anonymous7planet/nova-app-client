/**
 * 비밀번호 찾기 폼 규칙
 */
import { z } from 'zod';
import { rules } from '@/shared/utils/validation';
import type { PasswordResetRequest } from './types';

/** 비밀번호 찾기: 가입한 이메일 */
export const resetCodeRequestSchema = z.object({
  email: rules.email(),
});
export type ResetCodeRequestFormValues = z.infer<typeof resetCodeRequestSchema>;

/** 인증번호 + 새 비밀번호 (서버 `PasswordResetDto.ResetRequest` 검사와 같음) */
export const resetPasswordSchema = z
  .object({
    code: rules.verificationCode(),
    newPassword: rules.password(),
    newPasswordConfirm: rules.required(),
  })
  .refine((values) => values.newPassword === values.newPasswordConfirm, {
    path: ['newPasswordConfirm'],
    message: 'account.password.mismatch',
    when: ({ value }) => {
      const v = value as { newPasswordConfirm?: unknown };
      return typeof v.newPasswordConfirm === 'string' && v.newPasswordConfirm !== '';
    },
  });
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

/** 폼 값 → 새 비밀번호 저장 요청 */
export function toPasswordResetRequest(
  email: string,
  values: ResetPasswordFormValues,
): PasswordResetRequest {
  return {
    email: email.trim(),
    code: values.code.trim(),
    newPassword: values.newPassword,
    newPasswordConfirm: values.newPasswordConfirm,
  };
}
