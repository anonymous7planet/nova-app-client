/**
 * 계정만 있고 프로필이 없는 회원의 프로필 입력 폼 (4단계)
 *
 * ① 기본 프로필 → ② 학력·직업 → ③ 생활·가족 → ④ 관심사·자기소개
 *
 * 생년월일·성별·사는 곳은 계정을 만들 때 정해져 받지 않는다.
 * 방금 가입하다 저장하지 못했으면 입력한 값을 채우고 그 오류부터 보여 준다.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { SIGNUP_ERROR } from '../api/signupApi';
import { useCreateProfile } from '../hooks/useSignup';
import { profileDraft } from '../model/profileDraft';
import {
  PROFILE_SETUP_STEPS,
  profileSetupSchema,
  SIGNUP_DEFAULT_VALUES,
  type ProfileSetupValues,
} from '../model/schema';
import { AppearanceFields, NicknameField } from './BasicStep';
import { CareerStep } from './CareerStep';
import { IntroStep } from './IntroStep';
import { LifeStep } from './LifeStep';
import { Section } from './Section';
import { StepForm } from './StepForm';

const STEP_COMPONENTS = {
  basic: ProfileBasicStep,
  career: CareerStep,
  life: LifeStep,
  intro: IntroStep,
} as const;
const STEPS = PROFILE_SETUP_STEPS.map((step) => ({
  ...step,
  Component: STEP_COMPONENTS[step.key],
}));
const FIELD_BY_ERROR = { [SIGNUP_ERROR.NICKNAME_ALREADY_EXISTS]: 'nickname' } as const;

export interface ProfileSetupFormProps {
  onSaved: () => void;
  /** 입력칸 아래에 둘 내용 */
  children?: ReactNode;
}

export function ProfileSetupForm({ onSaved, children }: ProfileSetupFormProps) {
  const { t } = useTranslation('auth');
  const createProfile = useCreateProfile();
  const [draft] = useState(profileDraft.get);
  // 다음에 로그인한 사람에게 보이지 않게 한다
  useEffect(() => profileDraft.clear, []);

  const submit = async (values: ProfileSetupValues) => {
    await createProfile.mutateAsync(values);
    onSaved();
  };

  return (
    <StepForm<ProfileSetupValues>
      steps={STEPS}
      resolver={zodResolver(profileSetupSchema)}
      defaultValues={profileSetupSchema.safeParse(draft?.values).data ?? DEFAULT_VALUES}
      fieldByError={FIELD_BY_ERROR}
      submitLabel={t('profileSetup.submit')}
      submittingLabel={t('profileSetup.submitting')}
      onSubmit={submit}
      initialError={draft?.error}
      notice={<Text className="text-base text-foreground">{t('profileSetup.notice')}</Text>}
    >
      {children}
    </StepForm>
  );
}

const DEFAULT_VALUES = Object.fromEntries(
  Object.keys(profileSetupSchema.shape).map((name) => [
    name,
    SIGNUP_DEFAULT_VALUES[name as keyof ProfileSetupValues],
  ]),
) as ProfileSetupValues;

function ProfileBasicStep() {
  const { t } = useTranslation('auth');
  return (
    <Section title={t('signup.section.basic')}>
      <NicknameField />
      <AppearanceFields />
    </Section>
  );
}
