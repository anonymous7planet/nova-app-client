/**
 * 여러 단계로 나눈 입력 폼. 회원가입과 프로필 입력이 함께 쓴다.
 *
 * - 폼은 하나이고 단계마다 보이는 칸만 바뀐다. "다음" 은 지금 단계 칸만 검사한다.
 * - 서버가 입력 오류를 보내면 그 칸이 있는 단계로 돌아가 보여 준다.
 * - 화면 틀(스크롤)은 단계가 바뀔 때 새로 만들어 맨 위부터 보이게 한다.
 */
import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import {
  FormProvider,
  useForm,
  type DefaultValues,
  type FieldValues,
  type Path,
  type Resolver,
  type UseFormSetValue,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@/shared/api/errorHandler';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { findStepIndex, toSignupField, type SignupStepKey } from '../model/schema';
import { StepIndicator } from './StepIndicator';

/** 서버 오류를 입력칸별 문구로 바꾼다. 칸을 알 수 없는 오류면 빈 목록 */
function toFieldErrors<T extends FieldValues>(
  error: unknown,
  fieldByError: StepFormProps<T>['fieldByError'],
) {
  if (!isNovaApiError(error)) return [];
  const field = fieldByError[error.code];
  if (field) return [{ field, message: error.message }];
  return error.violations.map((violation) => ({
    field: toSignupField(violation.field) as Path<T>,
    message: violation.message,
  }));
}

export interface FormStep {
  key: SignupStepKey;
  fields: readonly string[];
  Component: ComponentType;
}

export interface StepFormProps<T extends FieldValues> {
  steps: readonly FormStep[];
  resolver: Resolver<T>;
  defaultValues: DefaultValues<T>;
  /** 서버 오류 코드 → 오류를 보여 줄 칸 */
  fieldByError: Record<string, Path<T> | undefined>;
  submitLabel: string;
  submittingLabel: string;
  /** 실패하면 오류를 던진다. 칸 연결과 안내는 이 폼이 한다 */
  onSubmit: (values: T) => Promise<void>;
  /** 서버 오류를 보여 주기 전에 할 일 */
  onServerError?: (code: string, setValue: UseFormSetValue<T>) => void;
  /** 열자마자 보여 줄 서버 오류. 그 칸이 있는 단계에서, 칸을 모르면 마지막 단계에서 시작한다 */
  initialError?: unknown;
  /** 단계 표시 위에 둘 안내 */
  notice?: ReactNode;
  /** 입력칸 아래에 둘 내용 */
  children?: ReactNode;
}

export function StepForm<T extends FieldValues>({
  steps,
  resolver,
  defaultValues,
  fieldByError,
  submitLabel,
  submittingLabel,
  onSubmit,
  onServerError,
  initialError,
  notice,
  children,
}: StepFormProps<T>) {
  const { t } = useTranslation('auth');
  const lastStep = steps.length - 1;
  const [initialErrors] = useState(() => toFieldErrors(initialError, fieldByError));
  const [step, setStep] = useState(() => {
    if (!initialError) return 0;
    const stepIndex = findStepIndex(initialErrors[0]?.field ?? '', steps);
    return stepIndex >= 0 ? stepIndex : lastStep;
  });
  const methods = useForm<T>({ resolver, defaultValues });
  const { trigger, handleSubmit, setError, setValue, subscribe, getFieldState, formState } =
    methods;
  const { isSubmitting } = formState;
  const { key, fields, Component } = steps[step]!;

  // "다음" 으로 검사한 칸은 고쳐도 오류가 남으므로, 오류가 있는 칸은 바꿀 때마다 다시 검사한다
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ name }) => {
          if (name && getFieldState(name as Path<T>).error) void trigger(name as Path<T>);
        },
      }),
    [subscribe, getFieldState, trigger],
  );

  const goNext = async () => {
    if (await trigger([...fields] as Path<T>[], { shouldFocus: true })) setStep(step + 1);
  };

  const showError = (error: unknown) => {
    if (isNovaApiError(error)) onServerError?.(error.code, setValue);
    const violations = toFieldErrors(error, fieldByError);
    if (violations.length === 0) {
      handleApiError(error);
      return;
    }
    violations.forEach(({ field, message }) => setError(field, { type: 'server', message }));
    const stepIndex = findStepIndex(violations[0]!.field, steps);
    if (stepIndex >= 0) setStep(stepIndex);
  };

  // 시작 단계는 위에서 정했으므로 여기서는 문구만 붙인다
  useEffect(() => {
    if (!initialError) return;
    if (initialErrors.length === 0) handleApiError(initialError);
    initialErrors.forEach(({ field, message }) => setError(field, { type: 'server', message }));
  }, [initialError, initialErrors, setError]);

  const submit = handleSubmit(
    async (values) => {
      try {
        await onSubmit(values);
      } catch (error) {
        showError(error);
      }
    },
    // 앞 단계에 오류가 남아 있으면 그 단계로 돌아간다
    (errors) => {
      const stepIndex = Math.min(
        ...Object.keys(errors)
          .map((field) => findStepIndex(field, steps))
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
                disabled={isSubmitting}
                onPress={() => setStep(step - 1)}
              >
                {t('signup.button.prev')}
              </Button>
            )}
            {step < lastStep ? (
              <Button className="flex-1" onPress={() => void goNext()}>
                {t('signup.button.next')}
              </Button>
            ) : (
              <Button className="flex-1" loading={isSubmitting} onPress={() => void submit()}>
                {isSubmitting ? submittingLabel : submitLabel}
              </Button>
            )}
          </>
        }
      >
        {notice}
        <StepIndicator steps={steps} current={step} />
        <Component />
        {children}
      </Screen>
    </FormProvider>
  );
}
