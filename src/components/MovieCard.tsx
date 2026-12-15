import { Image } from 'expo-image';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { displayTitle } from '../api/movies';
import type { MovieWithRating } from '../types';
import { ScoreBadge } from './ScoreBadge';

export function MovieCard({ item }: { item: MovieWithRating }) {
  const { movie, rating } = item;
  const title = displayTitle(movie);
  const posters = [movie.posterUrl, rating?.posterUrl].filter((u): u is string => !!u);
  const [posterIndex, setPosterIndex] = useState(0);
  const meta = [movie.genre, movie.duration, movie.classification].filter(Boolean).join(' · ');

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && rating && styles.pressed]}
      onPress={rating ? () => Linking.openURL(rating.url) : undefined}
      accessibilityRole={rating ? 'link' : undefined}
    >
      <Image
        source={posters[posterIndex]}
        onError={() => setPosterIndex((i) => i + 1)}
        style={styles.poster}
        contentFit="cover"
        transition={150}
      />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {movie.title && movie.title !== movie.originalTitle ? (
          <Text style={styles.original} numberOfLines={1}>
            {movie.originalTitle}
          </Text>
        ) : null}
        {meta ? (
          <Text style={styles.meta} numberOfLines={1}>
            {meta}
          </Text>
        ) : null}
        <View style={styles.scores}>
          {rating ? (
            <>
              <ScoreBadge
                label="Critics"
                score={rating.criticsScore}
                certified={rating.certifiedFresh}
              />
              <ScoreBadge label="Audience" score={rating.audienceScore} />
            </>
          ) : (
            <Text style={styles.noRating}>Not found on Rotten Tomatoes</Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 12,
    marginHorizontal: 12,
    marginVertical: 6,
    borderRadius: 12,
    backgroundColor: '#1c1c1e',
  },
  pressed: { opacity: 0.7 },
  poster: { width: 80, height: 120, borderRadius: 8, backgroundColor: '#2c2c2e' },
  body: { flex: 1, marginLeft: 12 },
  title: { color: '#fff', fontSize: 17, fontWeight: '600' },
  original: { color: '#9a9a9a', fontSize: 13, marginTop: 2 },
  meta: { color: '#9a9a9a', fontSize: 13, marginTop: 4 },
  scores: { flexDirection: 'row', marginTop: 'auto', paddingTop: 8 },
  noRating: { color: '#8a8a8a', fontSize: 13, fontStyle: 'italic' },
});
