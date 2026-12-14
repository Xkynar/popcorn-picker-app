import type { Movie } from '../types';

const NOS_BASE = 'https://www.cinemas.nos.pt';
const CATALOG_URL = `${NOS_BASE}/graphql/execute.json/cinemas/getAllMovies`;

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

function absoluteUrl(path: string | null): string | null {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${NOS_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function parseMovie(item: NosItem): Movie | null {
  const id = str(item.uuid);
  const originalTitle = str(item.originaltitle);
  const releaseDate = parseDate(item.releasedate);
  if (!id || !originalTitle || !releaseDate) return null;

  return {
    id,
    originalTitle,
    title: str(item.title),
    releaseDate,
    genre: str(item.genre),
    classification: str(item.classification),
    duration: str(item.duration),
    synopsis: nested(item, 'synopsis', 'plaintext'),
    posterUrl: absoluteUrl(nested(item, 'portraitimages', 'path')),
    trailerUrl: str(item.trailer),
  };
}

/** Keep in-theater movies once each (NOS lists one entry per format). */
export function parseCatalog(payload: unknown): Movie[] {
  const items = (payload as { data?: { movieList?: { items?: NosItem[] } } })?.data
    ?.movieList?.items;
  if (!Array.isArray(items)) throw new Error('Unexpected NOS catalog format');

  const unique = new Map<string, NosItem>();
  for (const item of items) {
    if (!item?.intheaters) continue;
    unique.set(`${item.originaltitle}|${item.releasedate}`, item);
  }
  return [...unique.values()]
    .map(parseMovie)
    .filter((m): m is Movie => m !== null);
}

export async function fetchCatalog(fetchFn: typeof fetch = fetch): Promise<Movie[]> {
  const response = await fetchFn(CATALOG_URL);
  if (!response.ok) throw new Error(`NOS Cinemas returned ${response.status}`);
  return parseCatalog(await response.json());
}
