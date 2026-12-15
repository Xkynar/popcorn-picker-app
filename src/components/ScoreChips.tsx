import { StyleSheet, Text, View } from 'react-native';

import type { Rating } from '../types';
import { colors, fonts } from '../theme';
import { ScoreChip } from './ScoreChip';

/** The two lenses joined by a bridge, like the glasses in the logo. */
export function ScoreChips({ rating }: { rating: Rating | null }) {
  if (!rating) return <Text style={styles.none}>Not on Rotten Tomatoes</Text>;
  return (
    <View style={styles.row}>
      <ScoreChip kind="critics" score={rating.criticsScore} />
      <View style={styles.bridge} />
      <ScoreChip kind="audience" score={rating.audienceScore} />
      {rating.certifiedFresh ? <Text style={styles.certified}>Certified Fresh</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  bridge: { width: 6, height: 3, backgroundColor: colors.black, marginTop: -8 },
  certified: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 11, marginLeft: 8 },
  none: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12, fontStyle: 'italic' },
});
