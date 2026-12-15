import { imageUrl } from '../api/images';
import type { Movie } from '../types';
import { movieKey } from './merge';
import type { CinemaProvider } from './types';

const NOS_BASE = 'https://www.cinemas.nos.pt';
const CATALOG_URL = `${NOS_BASE}/graphql/execute.json/cinemas/getAllMovies`;
const CINEMA_ID = 'nos';
const CINEMA_NAME = 'NOS Cinemas';

type NosItem = Record<string, unknown>;

/** Parse NOS dates like "2026-12-10T00:00". */
function parseDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function str(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function nested(item: NosItem, key: string, field: string): string | null {
  const value = item[key];
  return value && typeof value === 'object'
    ? str((value as Record<string, unknown>)[field])
    : null;
}

/** NOS image references come as a path or a URL, depending on the field. */
function imageRef(item: NosItem, key: string): string | null {
  const value = item[key];
  if (typeof value === 'string') return str(value);
  if (!value || typeof value !== 'object') return null;
  const ref = value as Record<string, unknown>;
  return str(ref._publishUrl) ?? str(ref._dynamicUrl) ?? str(ref.path) ?? str(ref._path);
}

function slugify(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * The movie's page on cinemas.nos.pt: a link from the catalog when there is
 * one, otherwise the site's /filmes/<slug> page.
 */
export function movieUrl(item: NosItem): string {
  const direct = str(item.url) ?? str(item.link) ?? str(item.pageurl);
  if (direct) return imageUrl(direct, NOS_BASE) ?? NOS_BASE;
  const slug = str(item.slug) ?? str(item.urlslug) ?? slugify(String(item.title ?? item.originaltitle ?? ''));
  return slug ? `${NOS_BASE}/filmes/${slug}` : NOS_BASE;
}

export function parseMovie(item: NosItem): Movie | null {
  const uuid = str(item.uuid);
  const originalTitle = str(item.originaltitle);
  const releaseDate = parseDate(item.releasedate);
  if (!uuid || !originalTitle || !releaseDate) return null;

  const portrait = imageUrl(imageRef(item, 'portraitimages'), NOS_BASE);
  const landscape = imageUrl(imageRef(item, 'landscapeimages'), NOS_BASE);
  return {
    id: movieKey(originalTitle, releaseDate),
    originalTitle,
    title: str(item.title),
    releaseDate,
    genre: str(item.genre),
    classification: str(item.classification),
    duration: str(item.duration),
    synopsis: nested(item, 'synopsis', 'plaintext') ?? str(item.synopsis),
    director: str(item.director),
    cast: str(item.cast),
    posterUrl: portrait ?? landscape,
    backdropUrl: landscape,
    trailerUrl: imageUrl(str(item.trailer)),
    listings: [{ cinemaId: CINEMA_ID, cinemaName: CINEMA_NAME, movieId: uuid, url: movieUrl(item) }],
  };
}

/** Keep in-theater movies once each (NOS lists one entry per format). */
export function parseCatalog(payload: unknown): Movie[] {
  const items = (payload as { data?: { movieList?: { items?: NosItem[] } } })?.data
    ?.movieList?.items;
  if (!Array.isArray(items)) throw new Error('Unexpected NOS catalog format');

  const unique = new Map<string, Movie>();
  for (const item of items) {
    if (!item?.intheaters) continue;
    const movie = parseMovie(item);
    if (movie && !unique.has(movie.id)) unique.set(movie.id, movie);
  }
  return [...unique.values()];
}

export const nos: CinemaProvider = {
  id: CINEMA_ID,
  name: CINEMA_NAME,
  async fetchMovies(fetchFn = fetch) {
    const response = await fetchFn(CATALOG_URL);
    if (!response.ok) throw new Error(`${CINEMA_NAME} returned ${response.status}`);
    return parseCatalog(await response.json());
  },
};
