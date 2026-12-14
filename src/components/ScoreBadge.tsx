import { StyleSheet, Text, View } from 'react-native';

interface Props {
  label: string;
  score: number | null;
  /** Show a "certified" marker next to the score. */
  certified?: boolean;
}

export function scoreColor(score: number | null): string {
  if (score === null) return '#8a8a8a';
  if (score >= 75) return '#1f9d55';
  if (score >= 60) return '#d69e2e';
  return '#e53e3e';
}

export function ScoreBadge({ label, score, certified }: Props) {
  return (
    <View style={styles.badge}>
      <Text style={[styles.score, { color: scoreColor(score) }]}>
        {score === null ? '–' : `${score}%`}
        {certified ? ' ★' : ''}
      </Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { marginRight: 18 },
  score: { fontSize: 20, fontWeight: '700' },
  label: { fontSize: 11, color: '#9a9a9a', textTransform: 'uppercase', letterSpacing: 0.5 },
});
