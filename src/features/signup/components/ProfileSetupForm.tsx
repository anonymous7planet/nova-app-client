/**
 * 계정만 있고 프로필이 없는 회원의 프로필 입력 폼: 사진, 닉네임, 관심사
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
import { profileSetupSchema, type ProfileSetupValues } from '../model/schema';
import { NicknameField } from './BasicFields';
import { HobbyFields } from './IntroFields';
import { PhotoField } from './PhotoField';
import { StepForm } from './StepForm';

const STEPS = [
  { key: 'profile', fields: Object.keys(profileSetupSchema.shape), Component: SetupFields },
] as const;
const DEFAULT_VALUES: ProfileSetupValues = { photo: null, nickname: '', hobbies: [] };
const FIELD_BY_ERROR = {
  [SIGNUP_ERROR.NICKNAME_ALREADY_EXISTS]: 'nickname',
  [SIGNUP_ERROR.PHOTO_INVALID]: 'photo',
} as const;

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

function SetupFields() {
  return (
    <>
      <PhotoField />
      <NicknameField />
      <HobbyFields />
    </>
  );
}
