/** 회원이 직접 적은 정보: 기본 정보와 결혼·가족. 서류로 확인하지 않았으므로 "본인 입력" 을 붙인다 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Card } from '@/shared/ui/Card';
import { CodeNames } from '@/shared/ui/CodeNames';
import type { BasicInfo, MatchInfo, MemberProfile } from '../model/types';

/** 회원이 글로 적은 칸. 공개하지 않았으면 서버가 보내지 않는다 */
const TEXT_FACTS = [
  'companyName',
  'kindergarten',
  'elementarySchool',
  'middleSchool',
  'highSchool',
  'university',
  'major',
  'graduateSchool',
  'graduateMajor',
] as const;
const isText = (name: FactName) =>
  name === 'height' || (TEXT_FACTS as readonly FactName[]).includes(name);

/** 서버 코드 이름과 같은 칸. 글로 적은 칸과, 코드가 아니라 `Y`·`N` 인 자녀 여부는 따로 그린다 */
type FactName =
  'educationLevel' | 'religion' | keyof BasicInfo | keyof MatchInfo | (typeof TEXT_FACTS)[number];
type Fact = readonly [FactName, string | null | undefined];

export function ProfileFacts({ profile }: { profile: MemberProfile }) {
  const { t } = useTranslation('member');
  // 나와 상대가 모두 맞선 회원일 때만 온다
  const match = profile.matchInfo;
  const basic = profile.basicInfo;
  return (
    <>
      <FactCard
        title={t('profile.basic')}
        facts={[
          ['height', basic?.height == null ? null : String(basic.height)],
          ['bodyType', basic?.bodyType],
          ['mbti', basic?.mbti],
          ['bloodType', basic?.bloodType],
          ['jobCategory', basic?.jobCategory],
          ['smoker', basic?.smoker],
          ['drinker', basic?.drinker],
          ['educationLevel', profile.educationLevel],
          ['incomeRange', match?.incomeRange],
          ['religion', profile.religion],
        ]}
      />
      <FactCard
        title={t('profile.career')}
        facts={TEXT_FACTS.map((name) => [name, profile[name]] as const)}
      />
      <FactCard
        title={t('profile.family')}
        facts={[
          ['maritalStatus', match?.maritalStatus],
          ['marriagePlan', match?.marriagePlan],
          ['hasChildren', match?.hasChildren],
          ['siblingOrder', match?.siblingOrder],
        ]}
      />
    </>
  );
}

/** 적지 않은 칸은 빼고, 남는 칸이 없으면 카드도 보여 주지 않는다 */
function FactCard({ title, facts }: { title: string; facts: readonly Fact[] }) {
  const { t } = useTranslation(['member', 'auth']);
  const filled = facts.filter((fact): fact is readonly [FactName, string] => !!fact[1]);
  if (filled.length === 0) return null;
  return (
    <Card>
      <View className="mb-3 flex-row items-center justify-between gap-3">
        <Text
          accessibilityRole="header"
          className="shrink text-sm font-semibold text-muted-foreground"
        >
          {title}
        </Text>
        <Text className="text-xs text-muted-foreground">{t('profile.selfReported')}</Text>
      </View>
      <View className="flex-row flex-wrap gap-y-4">
        {filled.map(([name, value]) => (
          <View key={name} accessible className="w-1/2 gap-0.5 pr-3">
            <Text className="text-xs text-muted-foreground">{t(`auth:signup.field.${name}`)}</Text>
            <Text className="text-base font-semibold text-foreground">
              {isText(name) ? (
                value
              ) : name === 'hasChildren' || name === 'smoker' || name === 'drinker' ? (
                t(`profile.${name}.${value === 'Y' ? 'Y' : 'N'}`)
              ) : (
                <CodeNames enumName={name} codes={[value]} />
              )}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
