/** 소개팅/맞선에 필요한데 비어 있는 항목. 누르면 채우는 화면으로 간다 */
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Icon, type IconProps } from '@/shared/ui/Icon';
import { groupByPlace, type RequiredPlace } from '../model/modes';

const ICONS: Record<RequiredPlace, IconProps['name']> = {
  photos: 'images-outline',
  profile: 'person-circle-outline',
  preference: 'heart-circle-outline',
};

export interface RequiredItemsProps {
  title: string;
  /** 서버가 준 항목 코드 */
  codes: readonly string[];
  onOpen: (place: RequiredPlace) => void;
}

export function RequiredItems({ title, codes, onOpen }: RequiredItemsProps) {
  const { t } = useTranslation('member');
  return (
    <View className="gap-2 rounded-xl bg-warning/10 p-4">
      <Text role="alert" className="text-sm font-semibold leading-5 text-warning">
        {title}
      </Text>
      {groupByPlace(codes).map(({ place, items }) => {
        const name = t(`mode.required.place.${place}`);
        const detail = items.map((item) => t(`mode.required.item.${item}`)).join(', ');
        return (
          <Pressable
            key={place}
            accessibilityRole="button"
            accessibilityLabel={`${name}, ${detail}`}
            onPress={() => onOpen(place)}
            className="min-h-14 flex-row items-center gap-3 rounded-lg bg-card px-3 py-2 active:opacity-60"
          >
            <Icon name={ICONS[place]} size={22} className="text-primary" />
            <View className="flex-1">
              <Text className="text-base text-foreground">{name}</Text>
              <Text className="text-sm text-muted-foreground">{detail}</Text>
            </View>
            <Icon name="chevron-forward" size={18} className="text-muted-foreground" />
          </Pressable>
        );
      })}
    </View>
  );
}
