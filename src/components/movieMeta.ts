import type { Movie } from '../types';

export function movieMeta(movie: Movie): string {
  const parts = [movie.genre, movie.duration, movie.classification];
  // With more than one chain, say where it's showing.
  if (movie.listings.length > 1) parts.push(movie.listings.map((l) => l.cinemaName).join(' + '));
  return parts.filter(Boolean).join(' · ');
}
