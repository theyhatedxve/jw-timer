import { Text, View } from 'react-native';

import { homeTheme } from '../../../constants/homeTheme';
import { PROFILE_TEXT as text } from '../../../constants/strings/profileEn';
import { useAppTheme } from '../../context/AppearanceContext';
import { useProfileStyles } from '../../styles/profile/profileForm.styles';
import AppIcon from '../common/AppIcon';

interface Props {
  readonly name: string;
  readonly languageLabel: string;
  readonly timezone: string;
  readonly scheduleSummary: readonly {
    readonly type: 'midweek' | 'weekend';
    readonly day: string;
    readonly time: string;
    readonly configured: boolean;
  }[];
}

export default function ProfileHeroCard({
  name,
  languageLabel,
  timezone,
  scheduleSummary,
}: Props) {
  const { resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];
  const styles = useProfileStyles();

  return (
    <View style={[styles.hero, { backgroundColor: heroColors.hero }]}>
      <View style={styles.heroIdentity}>
        <Text
          accessibilityRole="header"
          numberOfLines={2}
          style={[styles.heroTitle, { color: heroColors.heroText }]}
        >
          {name.trim() || text.title}
        </Text>
        <View style={styles.heroMeta}>
          <View style={styles.heroMetaItem}>
            <AppIcon name="globe" color={heroColors.accent} size={14} />
            <Text style={[styles.heroMetaText, { color: heroColors.detail }]}>
              {languageLabel}
            </Text>
          </View>
          <View style={styles.heroMetaItem}>
            <AppIcon name="clock" color={heroColors.accent} size={14} />
            <Text style={[styles.heroMetaText, { color: heroColors.detail }]}>
              {timezone}
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.heroScheduleRow, { borderTopColor: heroColors.badge }]}>
        {scheduleSummary.map(item => (
          <View key={item.type} style={styles.heroScheduleItem}>
            <Text style={[styles.heroScheduleLabel, { color: heroColors.accent }]}>
              {text[item.type]}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.heroScheduleValue,
                { color: item.configured ? heroColors.heroText : heroColors.detail },
              ]}
            >
              {item.configured ? `${item.day} · ${item.time}` : text.notSet}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
