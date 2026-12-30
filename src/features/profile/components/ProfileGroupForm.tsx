/** 프로필 묶음 하나를 고치는 폼. 회원가입과 같은 칸을 쓰고, 이 묶음만 저장한다 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  ALWAYS_REQUIRED,
  profileGroupSchema,
  ProfileGroupFields,
  toProfileField,
  type ProfileFormValues,
} from '@/features/signup';
import { GenderCode } from '@/features/auth';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { useConfirmLeave } from '@/shared/hooks/useConfirmLeave';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { Screen } from '@/shared/ui/Screen';
import { maskPhone } from '@/shared/utils/string';
import { usePatchProfile } from '../hooks/useMyInfo';
import {
  requiredFieldsOf,
  toPatchGroup,
  toView,
  type DatingService,
  type ProfileSection,
} from '../model/datingItems';
import { toProfileFormValues } from '../model/schema';
import type { MyInfo } from '../model/types';

/** 이미 다른 회원이 쓰는 닉네임 */
const NICKNAME_ALREADY_EXISTS = 'MEMBER-409-01';

export interface ProfileGroupFormProps {
  section: ProfileSection;
  info: MyInfo;
  /** 채우려는 서비스. 이 서비스의 필수 항목을 비울 수 없다 */
  service: DatingService | null;
  onSaved: () => void;
  onCancel: () => void;
}

export function ProfileGroupForm({
  section,
  info,
  service,
  onSaved,
  onCancel,
}: ProfileGroupFormProps) {
  const { t } = useTranslation();
  const patch = usePatchProfile();
  const group = toPatchGroup(section);
  // 연 소득만 고칠 때는 화면에 없는 직업 칸 때문에 저장이 막히지 않게 한다
  const required =
    section === 'income' ? new Set<string>(ALWAYS_REQUIRED) : requiredFieldsOf(service);
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileGroupSchema(group, required)),
    defaultValues: toProfileFormValues(info, required.has('introductions')),
  });
  const allowLeave = useConfirmLeave(form.formState.isDirty);

  const submit = form.handleSubmit(async (values) => {
    try {
      await patch.mutateAsync({ group, values });
    } catch (error) {
      if (isNovaApiError(error) && error.code === NICKNAME_ALREADY_EXISTS) {
        form.setError('nickname', { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, form.setError, { mapField: toProfileField })) {
        handleApiError(error);
      }
      return;
    }
    allowLeave();
    onSaved();
  });

  return (
    <FormProvider {...form}>
      <Screen
        footer={
          <>
            <Button variant="outline" className="flex-1" onPress={onCancel}>
              {t('button.cancel')}
            </Button>
            <Button className="flex-1" loading={patch.isPending} onPress={() => void submit()}>
              {t('button.save')}
            </Button>
          </>
        }
      >
        <ProfileGroupFields view={toView(section, service)} required={required} />
        {group === 'basic' && <FixedInfo info={info} />}
      </Screen>
    </FormProvider>
  );
}

/** 본인인증으로 확인해 바꿀 수 없는 정보 */
function FixedInfo({ info }: { info: MyInfo }) {
  const { t } = useTranslation();
  const gender = GenderCode.fromCode(info.gender);
  return (
    <Notice
      title={t('profile.fixed')}
      items={[
        [info.account.name, gender && t(gender.labelKey)].filter(Boolean).join(' · '),
        `${info.birthDate} · ${maskPhone(info.account.phoneNumber)}`,
        info.account.email,
      ]}
    />
  );
}
