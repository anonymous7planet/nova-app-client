/**
 * 회원가입 폼 (6단계)
 *
 * ① 계정·연락처 → ② 기본 프로필 → ③ 학력·직업 → ④ 생활·가족 → ⑤ 관심사·자기소개 → ⑥ 약관 동의
 *
 * 서버에는 두 번 나눠 보낸다: 계정 만들기 → 받은 토큰으로 프로필 저장.
 * 프로필만 저장하지 못했으면 계정은 이미 있으므로 다시 만들지 않고, 입력한 값을 프로필 입력 화면(`ProfileSetupForm`)으로 넘긴다.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import type { UseFormSetValue } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { LoginResponse } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { SIGNUP_ERROR } from '../api/signupApi';
import { signupKeys, useCreateProfile, useSignup } from '../hooks/useSignup';
import type { ProfileDraft } from '../model/profileDraft';
import {
  SIGNUP_DEFAULT_VALUES,
  SIGNUP_STEPS,
  signupSchema,
  type SignupField,
  type SignupFormValues,
} from '../model/schema';
import { AccountStep } from './AccountStep';
import { AgreementStep } from './AgreementStep';
import { BasicStep } from './BasicStep';
import { CareerStep } from './CareerStep';
import { IntroStep } from './IntroStep';
import { LifeStep } from './LifeStep';
import { StepForm } from './StepForm';

const STEP_COMPONENTS = {
  account: AccountStep,
  basic: BasicStep,
  career: CareerStep,
  life: LifeStep,
  intro: IntroStep,
  agreement: AgreementStep,
} as const;
const STEPS = SIGNUP_STEPS.map((step) => ({ ...step, Component: STEP_COMPONENTS[step.key] }));

/** 서버 오류를 보여 줄 칸 */
const FIELD_BY_ERROR: Record<string, SignupField | undefined> = {
  [SIGNUP_ERROR.EMAIL_NOT_VERIFIED]: 'emailVerificationToken',
  [SIGNUP_ERROR.EMAIL_ALREADY_EXISTS]: 'email',
  [SIGNUP_ERROR.PHONE_ALREADY_EXISTS]: 'phoneNumber',
  [SIGNUP_ERROR.QUOTA_FULL]: 'gender',
  // 나이 범위는 서버 설정이라 바뀔 수 있다. 서버 문구를 그대로 보여 준다
  [SIGNUP_ERROR.AGE_NOT_ALLOWED]: 'birthDate',
};

export interface SignupFormProps {
  /**
   * 계정을 만들었다. 서버가 가입과 동시에 로그인 응답(토큰 포함)을 준다.
   * 프로필을 저장하지 못했으면 입력한 값과 오류를 `unsaved` 로 넘긴다.
   */
  onSignedUp: (response: LoginResponse, unsaved?: ProfileDraft) => void;
}

export function SignupForm({ onSignedUp }: SignupFormProps) {
  const { t } = useTranslation('auth');
  const signup = useSignup();
  const createProfile = useCreateProfile();
  const queryClient = useQueryClient();

  const submit = async (values: SignupFormValues) => {
    const response = await signup.mutateAsync(values);
    tokenStore.setTokens(response.tokenInfo);
    try {
      await createProfile.mutateAsync(values);
    } catch (error) {
      onSignedUp(response, { values, error });
      return;
    }
    onSignedUp(response);
  };

  const prepareRetry = (code: string, setValue: UseFormSetValue<SignupFormValues>) => {
    // 확인증이 만료됨(1시간) → 지워야 인증 버튼이 다시 나온다
    if (code === SIGNUP_ERROR.EMAIL_NOT_VERIFIED) setValue('emailVerificationToken', '');
    // 자리가 참 → 다시 조회하면 성별에 마감 표시가 붙거나 화면이 마감 안내로 바뀐다
    if (code === SIGNUP_ERROR.QUOTA_FULL || code === SIGNUP_ERROR.DAILY_LIMIT_EXCEEDED) {
      void queryClient.invalidateQueries({ queryKey: signupKeys.availability });
    }
  };

  return (
    <StepForm
      steps={STEPS}
      resolver={zodResolver(signupSchema)}
      defaultValues={SIGNUP_DEFAULT_VALUES}
      fieldByError={FIELD_BY_ERROR}
      submitLabel={t('signup.button.submit')}
      submittingLabel={t('signup.button.submitting')}
      onSubmit={submit}
      onServerError={prepareRetry}
    />
  );
}
