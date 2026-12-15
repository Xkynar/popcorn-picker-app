import { StyleSheet, Text, View } from 'react-native';

import { leavingSoon } from '../api/dates';
import { colors, fonts } from '../theme';

/** Small "Leaving in 3 days" hint; renders nothing for films not leaving soon. */
export function LeavingTag({ endDate }: { endDate: Date | null }) {
  const label = leavingSoon(endDate);
  if (!label) return null;
  return (
    <View style={styles.tag}>
      <Text style={styles.text}>⏳ {label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(232, 32, 79, 0.6)',
    backgroundColor: 'rgba(232, 32, 79, 0.15)',
  },
  text: { color: colors.text, fontFamily: fonts.medium, fontSize: 11 },
});
