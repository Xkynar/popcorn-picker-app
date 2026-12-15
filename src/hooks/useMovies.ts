import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchMoviesWithRatings } from '../api/movies';
import type { MovieWithRating } from '../types';

const CACHE_KEY = 'popcorn-picker/movies/v6';
/** Cached results newer than this are shown without refetching. */
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

interface Cached {
  savedAt: number;
  movies: MovieWithRating[];
}

function revive(movies: MovieWithRating[]): MovieWithRating[] {
  return movies.map((m) => ({
    ...m,
    movie: {
      ...m.movie,
      releaseDate: new Date(m.movie.releaseDate),
      endDate: m.movie.endDate ? new Date(m.movie.endDate) : null,
    },
  }));
}

async function readCache(): Promise<Cached | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as Cached;
    return { ...cached, movies: revive(cached.movies) };
  } catch {
    return null;
  }
}

export function useMovies() {
  const [movies, setMovies] = useState<MovieWithRating[]>([]);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const moviesRef = useRef<MovieWithRating[]>([]);

  const load = useCallback(async () => {
    setError(null);
    try {
      const fresh = await fetchMoviesWithRatings(moviesRef.current);
      const savedAt = Date.now();
      moviesRef.current = fresh;
      setMovies(fresh);
      setUpdatedAt(new Date(savedAt));
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt, movies: fresh }));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    (async () => {
      const cached = await readCache();
      if (cached) {
        moviesRef.current = cached.movies;
        setMovies(cached.movies);
        setUpdatedAt(new Date(cached.savedAt));
      }
      if (!cached || Date.now() - cached.savedAt > MAX_AGE_MS) await load();
      setLoading(false);
    })();
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  return { movies, updatedAt, loading, refreshing, error, refresh };
}
