/** 프로필 묶음 목록. 고른 서비스에 필요한 묶음을 위에 두고 남은 항목 수를 보여 준다 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { UNKNOWN_CODE, YesNoCode, type YesNo } from '@/shared/api/codes';
import { Card } from '@/shared/ui/Card';
import { CodeNames } from '@/shared/ui/CodeNames';
import type { IconProps } from '@/shared/ui/Icon';
import { Notice } from '@/shared/ui/Notice';
import { SummaryItem } from '@/shared/ui/SummaryItem';
import {
  countMissing,
  splitGroups,
  toView,
  type DatingService,
  type ProfileSection,
} from '../model/datingItems';
import type { MyInfo } from '../model/types';

const ICONS: Record<ProfileSection, IconProps['name']> = {
  basic: 'person-outline',
  hobby: 'color-palette-outline',
  introduction: 'chatbox-outline',
  appearance: 'body-outline',
  job: 'briefcase-outline',
  lifestyle: 'cafe-outline',
  education: 'school-outline',
  income: 'cash-outline',
  family: 'home-outline',
};

export interface ProfileGroupListProps {
  info: MyInfo;
  service: DatingService | null;
  /** 이 서비스에 모자란 항목 코드 */
  missingItems: readonly string[];
  onOpen: (group: ProfileSection) => void;
}

export function ProfileGroupList({ info, service, missingItems, onOpen }: ProfileGroupListProps) {
  const { t } = useTranslation();
  const { t: tMember } = useTranslation('member');
  const { t: tAuth } = useTranslation('auth');
  const summaries = useSummaries(info);
  const { needed, others } = splitGroups(service);
  const total = countMissing(missingItems);

  const renderGroups = (groups: readonly ProfileSection[]) => (
    <Card className="px-5 py-2">
      {groups.map((group) => {
        const count = countMissing(missingItems, group);
        return (
          <SummaryItem
            key={group}
            icon={ICONS[group]}
            title={t(`profile.group.${toView(group, service)}`)}
            values={summaries[group]}
            emptyText={t('profile.empty')}
            warning={count > 0 ? t('profile.missing', { count }) : undefined}
            onPress={() => onOpen(group)}
          />
        );
      })}
    </Card>
  );

  return (
    <View className="gap-4">
      {info.regionRequired && <Notice tone="warning" items={[tAuth('signup.regionRequired')]} />}
      {service && total > 0 && (
        <Notice
          tone="warning"
          items={[
            t('profile.missingTotal', {
              service: tMember(`serviceMode.${service}.name`),
              count: total,
            }),
          ]}
        />
      )}
      {renderGroups(needed)}
      {others.length > 0 && (
        <>
          <Text className="text-sm text-muted-foreground">
            {t(service ? 'profile.forMatch' : 'profile.forDating')}
          </Text>
          {renderGroups(others)}
        </>
      )}
    </View>
  );
}

const code = (enumName: string, value: string | null) =>
  value && value !== UNKNOWN_CODE[enumName] && <CodeNames enumName={enumName} codes={[value]} />;

/** 묶음마다 보여 줄 지금 값 */
function useSummaries(info: MyInfo): Record<ProfileSection, ReactNode[]> {
  const { t } = useTranslation();
  const { t: tAuth } = useTranslation('auth');
  const yesNo = (name: string, value: YesNo | null) => {
    const item = YesNoCode.fromCode(value);
    return item && `${tAuth(`signup.field.${name}`)} ${t(item.labelKey)}`;
  };
  const hobbies = info.hobbies ?? [];
  return {
    basic: [info.nickname, [info.account.city, info.account.district].filter(Boolean).join(' ')],
    hobby: [
      hobbies.length > 0 && <CodeNames enumName="hobby" codes={hobbies} />,
      (info.specialties ?? []).map((value) => tAuth(`specialty.${value}`, value)).join(', '),
    ],
    introduction: (info.introductions ?? []).map(({ title }) => title),
    appearance: [
      info.height && `${info.height}cm`,
      code('bodyType', info.bodyType),
      code('mbti', info.mbti),
    ],
    job: [code('jobCategory', info.jobCategory), info.jobDetail, info.companyName],
    lifestyle: [
      yesNo('isSmoker', info.isSmoker),
      yesNo('isDrinker', info.isDrinker),
      code('religion', info.religion),
    ],
    income: [code('incomeRange', info.incomeRange)],
    education: [code('educationLevel', info.educationLevel), info.university],
    family: [
      code('maritalStatus', info.maritalStatus),
      code('marriagePlan', info.marriagePlan),
      code('siblingOrder', info.siblingOrder),
    ],
  };
}
