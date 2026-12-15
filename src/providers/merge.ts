import { normalizeTitle } from '../api/titles';
import type { Movie } from '../types';

/** The same film at different chains shares its original title and year. */
export function movieKey(originalTitle: string, releaseDate: Date): string {
  return `${normalizeTitle(originalTitle)}|${releaseDate.getFullYear()}`;
}

/**
 * Join catalogs from several chains into one list. Earlier catalogs win for
 * each field; later ones only fill gaps and add their listings.
 */
export function mergeCatalogs(catalogs: Movie[][]): Movie[] {
  const merged = new Map<string, Movie>();
  for (const movies of catalogs) {
    for (const movie of movies) {
      const existing = merged.get(movie.id);
      if (!existing) {
        merged.set(movie.id, { ...movie, listings: [...movie.listings] });
        continue;
      }
      const filled = { ...existing } as Record<string, unknown>;
      for (const [key, value] of Object.entries(movie)) {
        if (key !== 'listings' && filled[key] == null) filled[key] = value;
      }
      const known = new Set(existing.listings.map((l) => l.cinemaId));
      merged.set(movie.id, {
        ...(filled as unknown as Movie),
        listings: [...existing.listings, ...movie.listings.filter((l) => !known.has(l.cinemaId))],
      });
    }
  }
  return [...merged.values()];
}
