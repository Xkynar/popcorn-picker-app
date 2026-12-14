import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { sortMovies, type SortKey } from './src/api/movies';
import { MovieCard } from './src/components/MovieCard';
import { useMovies } from './src/hooks/useMovies';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'critics', label: 'Critics' },
  { key: 'audience', label: 'Audience' },
];

export default function App() {
  return (
    <SafeAreaProvider>
      <MovieList />
    </SafeAreaProvider>
  );
}

function MovieList() {
  const { movies, updatedAt, loading, refreshing, error, refresh } = useMovies();
  const [sort, setSort] = useState<SortKey>('critics');
  const sorted = useMemo(() => sortMovies(movies, sort), [movies, sort]);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.heading}>🍿 Popcorn Picker</Text>
        <View style={styles.sorts}>
          {SORTS.map(({ key, label }) => (
            <Pressable
              key={key}
              onPress={() => setSort(key)}
              style={[styles.sort, sort === key && styles.sortActive]}
            >
              <Text style={[styles.sortText, sort === key && styles.sortTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {error ? <Text style={styles.error}>Couldn't refresh: {error}</Text> : null}
      {loading && movies.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color="#fff" size="large" />
          <Text style={styles.hint}>Fetching movies and scores…</Text>
        </View>
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.movie.id}
          renderItem={({ item }) => <MovieCard item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#fff" />
          }
          ListEmptyComponent={<Text style={styles.hint}>No movies in theaters right now.</Text>}
          ListFooterComponent={
            updatedAt ? (
              <Text style={styles.footer}>
                Updated {updatedAt.toLocaleString()} · NOS Cinemas · Rotten Tomatoes
              </Text>
            ) : undefined
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  heading: { color: '#fff', fontSize: 28, fontWeight: '800' },
  sorts: { flexDirection: 'row', marginTop: 10 },
  sort: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#1c1c1e',
    marginRight: 8,
  },
  sortActive: { backgroundColor: '#fff' },
  sortText: { color: '#ccc', fontWeight: '600' },
  sortTextActive: { color: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: { color: '#9a9a9a', textAlign: 'center', marginTop: 12 },
  error: { color: '#ff6b6b', paddingHorizontal: 16, paddingBottom: 6 },
  footer: { color: '#666', fontSize: 12, textAlign: 'center', padding: 16 },
});
