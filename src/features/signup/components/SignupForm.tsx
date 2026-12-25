/**
 * 회원가입 폼 (6단계)
 *
 * ① 계정·연락처 → ② 기본 프로필 → ③ 학력·직업 → ④ 생활·가족 → ⑤ 관심사·자기소개 → ⑥ 약관 동의
 *
 * - 폼은 하나이고 단계마다 보이는 칸만 바뀐다. "다음" 은 지금 단계 칸만 검사한다.
 * - 서버가 입력 오류를 보내면 그 칸이 있는 단계로 돌아가 보여 준다.
 * - 화면 틀(스크롤)은 단계가 바뀔 때 새로 만들어 맨 위부터 보이게 한다.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { LoginResponse } from '@/features/auth';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { SIGNUP_ERROR } from '../api/signupApi';
import { signupKeys, useSignup } from '../hooks/useSignup';
import {
  findStepIndex,
  SIGNUP_DEFAULT_VALUES,
  SIGNUP_STEPS,
  signupSchema,
  toSignupField,
  type SignupField,
  type SignupFormValues,
} from '../model/schema';
import { AccountStep } from './AccountStep';
import { AgreementStep } from './AgreementStep';
import { BasicStep } from './BasicStep';
import { CareerStep } from './CareerStep';
import { IntroStep } from './IntroStep';
import { LifeStep } from './LifeStep';
import { StepIndicator } from './StepIndicator';

const STEP_COMPONENTS = {
  account: AccountStep,
  basic: BasicStep,
  career: CareerStep,
  life: LifeStep,
  intro: IntroStep,
  agreement: AgreementStep,
} as const;
const LAST_STEP = SIGNUP_STEPS.length - 1;

/** 서버 오류를 보여 줄 칸 */
const FIELD_BY_ERROR: Record<string, SignupField | undefined> = {
  [SIGNUP_ERROR.EMAIL_NOT_VERIFIED]: 'emailVerificationToken',
  [SIGNUP_ERROR.EMAIL_ALREADY_EXISTS]: 'email',
  [SIGNUP_ERROR.PHONE_ALREADY_EXISTS]: 'phoneNumber',
  [SIGNUP_ERROR.NICKNAME_ALREADY_EXISTS]: 'nickname',
  [SIGNUP_ERROR.QUOTA_FULL]: 'gender',
  // 나이 범위는 서버 설정이라 바뀔 수 있다. 서버 문구를 그대로 보여 준다
  [SIGNUP_ERROR.AGE_NOT_ALLOWED]: 'birthDate',
};

export interface SignupFormProps {
  /** 가입 성공. 서버가 가입과 동시에 로그인 응답(토큰 포함)을 준다 */
  onSignedUp: (response: LoginResponse) => void;
}

export function SignupForm({ onSignedUp }: SignupFormProps) {
  const { t } = useTranslation('auth');
  const signup = useSignup();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const methods = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: SIGNUP_DEFAULT_VALUES,
  });
  const { trigger, handleSubmit, setError, setValue } = methods;
  const { key, fields } = SIGNUP_STEPS[step]!;
  const Step = STEP_COMPONENTS[key];

  const goNext = async () => {
    if (await trigger([...fields], { shouldFocus: true })) setStep(step + 1);
  };

  const showError = (error: unknown) => {
    const field = isNovaApiError(error) ? FIELD_BY_ERROR[error.code] : undefined;
    if (isNovaApiError(error) && field) {
      // 확인증이 만료됨(1시간) → 지워야 인증 버튼이 다시 나온다
      if (field === 'emailVerificationToken') setValue(field, '');
      if (field === 'gender') {
        void queryClient.invalidateQueries({ queryKey: signupKeys.availability });
      }
      setError(field, { message: error.message });
      setStep(findStepIndex(field));
      return;
    }
    if (applyServerViolations(error, setError, { mapField: toSignupField, shouldFocus: false })) {
      const first = isNovaApiError(error) ? error.violations[0] : undefined;
      const stepIndex = first ? findStepIndex(toSignupField(first.field)) : -1;
      if (stepIndex >= 0) setStep(stepIndex);
      return;
    }
    // 오늘 인원이 참 → 다시 조회하면 화면이 마감 안내로 바뀐다
    if (isNovaApiError(error) && error.code === SIGNUP_ERROR.DAILY_LIMIT_EXCEEDED) {
      void queryClient.invalidateQueries({ queryKey: signupKeys.availability });
    }
    handleApiError(error);
  };

  const submit = handleSubmit(
    async (values) => {
      try {
        onSignedUp(await signup.mutateAsync(values));
      } catch (error) {
        showError(error);
      }
    },
    // 앞 단계에 오류가 남아 있으면 그 단계로 돌아간다
    (errors) => {
      const stepIndex = Math.min(
        ...Object.keys(errors)
          .map(findStepIndex)
          .filter((i) => i >= 0),
      );
      if (Number.isFinite(stepIndex)) setStep(stepIndex);
    },
  );

  return (
    <FormProvider {...methods}>
      <Screen
        key={key}
        footer={
          <>
            {step > 0 && (
              <Button
                variant="outline"
                className="flex-1"
                disabled={signup.isPending}
                onPress={() => setStep(step - 1)}
              >
                {t('signup.button.prev')}
              </Button>
            )}
            {step < LAST_STEP ? (
              <Button className="flex-1" onPress={() => void goNext()}>
                {t('signup.button.next')}
              </Button>
            ) : (
              <Button className="flex-1" loading={signup.isPending} onPress={() => void submit()}>
                {t(signup.isPending ? 'signup.button.submitting' : 'signup.button.submit')}
              </Button>
            )}
          </>
        }
      >
        <StepIndicator current={step} />
        <Step />
      </Screen>
    </FormProvider>
  );
}
