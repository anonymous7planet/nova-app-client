/** 프로필 수정 폼. 회원가입과 같은 칸·검사 규칙을 쓰고, 화면의 값으로 프로필 전체를 바꾼다 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  ProfileFields,
  profileSchema,
  toSignupField,
  type ProfileFormValues,
} from '@/features/signup';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { Screen } from '@/shared/ui/Screen';
import { useUpdateProfile } from '../hooks/useMyInfo';
import { toProfileFormValues } from '../model/schema';
import type { MyInfo } from '../model/types';

/** 이미 다른 회원이 쓰는 닉네임 */
const NICKNAME_ALREADY_EXISTS = 'AUTH-409-03';

export function ProfileEditForm({ info, onSaved }: { info: MyInfo; onSaved: () => void }) {
  const { t } = useTranslation();
  const update = useUpdateProfile();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: toProfileFormValues(info),
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await update.mutateAsync(values);
      onSaved();
    } catch (error) {
      if (isNovaApiError(error) && error.code === NICKNAME_ALREADY_EXISTS) {
        form.setError('nickname', { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, form.setError, { mapField: toSignupField })) {
        handleApiError(error);
      }
    }
  });

  return (
    <FormProvider {...form}>
      <Screen
        footer={
          <Button className="flex-1" loading={update.isPending} onPress={() => void submit()}>
            {t('button.save')}
          </Button>
        }
      >
        <Notice items={[t('profile.hint')]} />
        <ProfileFields />
      </Screen>
    </FormProvider>
  );
}
