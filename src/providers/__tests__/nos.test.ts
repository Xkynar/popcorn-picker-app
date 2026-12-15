import { imageUrl } from '../../api/images';
import { movieUrl, nos, parseCatalog, parseMovie } from '../nos';

const item = (overrides: Record<string, unknown> = {}) => ({
  uuid: 'a',
  originaltitle: 'Up',
  title: 'Up - Altamente!',
  releasedate: '2009-09-10T00:00',
  intheaters: true,
  genre: 'Animação',
  director: 'Pete Docter',
  portraitimages: { path: '/content/dam/up.jpg' },
  synopsis: { plaintext: 'Balloons.' },
  ...overrides,
});

describe('parseMovie', () => {
  it('maps fields, makes image URLs absolute and adds a NOS listing', () => {
    const movie = parseMovie(item())!;
    expect(movie.id).toBe('up|2009');
    expect(movie.title).toBe('Up - Altamente!');
    expect(movie.director).toBe('Pete Docter');
    expect(movie.releaseDate.getFullYear()).toBe(2009);
    expect(movie.posterUrl).toBe('https://www.cinemas.nos.pt/content/dam/up.jpg');
    expect(movie.synopsis).toBe('Balloons.');
    expect(movie.listings).toEqual([
      {
        cinemaId: 'nos',
        cinemaName: 'NOS Cinemas',
        movieId: 'a',
        url: 'https://www.cinemas.nos.pt/filmes',
      },
    ]);
  });

  it('keeps absolute poster URLs', () => {
    const movie = parseMovie(item({ portraitimages: { path: 'https://cdn.x/p.jpg' } }))!;
    expect(movie.posterUrl).toBe('https://cdn.x/p.jpg');
  });

  it('reads AEM-style image references and falls back to the landscape image', () => {
    expect(parseMovie(item({ portraitimages: { _publishUrl: 'https://p/x.jpg' } }))!.posterUrl).toBe(
      'https://p/x.jpg',
    );
    const movie = parseMovie(item({ portraitimages: null, landscapeimages: { _path: '/content/l.jpg' } }))!;
    expect(movie.posterUrl).toBe('https://www.cinemas.nos.pt/content/l.jpg');
    expect(movie.backdropUrl).toBe('https://www.cinemas.nos.pt/content/l.jpg');
  });

  it('skips items without the required fields', () => {
    expect(parseMovie(item({ uuid: null }))).toBeNull();
    expect(parseMovie(item({ releasedate: 'garbage' }))).toBeNull();
  });
});

describe('movieUrl', () => {
  it('builds /filmes/<slug>-<id> like the NOS site', () => {
    expect(movieUrl(item({ title: 'Club Kid', id: 10002062 }))).toBe(
      'https://www.cinemas.nos.pt/filmes/club-kid-10002062',
    );
    expect(movieUrl(item({ title: 'Club Kid', moviecode: '10002062' }))).toBe(
      'https://www.cinemas.nos.pt/filmes/club-kid-10002062',
    );
    expect(movieUrl(item({ title: 'Ação!', someId: '10002063' }))).toBe(
      'https://www.cinemas.nos.pt/filmes/acao-10002063',
    );
  });

  it('prefers a link or slug from the catalog', () => {
    expect(movieUrl(item({ url: '/filmes/up-1' }))).toBe('https://www.cinemas.nos.pt/filmes/up-1');
    expect(movieUrl(item({ slug: 'up-10000001', id: '10000001' }))).toBe(
      'https://www.cinemas.nos.pt/filmes/up-10000001',
    );
  });

  it('falls back to the films list without an id', () => {
    expect(movieUrl(item())).toBe('https://www.cinemas.nos.pt/filmes');
  });
});

describe('parseCatalog', () => {
  it('keeps in-theater movies once each', () => {
    const payload = {
      data: {
        movieList: {
          items: [
            item(),
            item({ uuid: 'a-3d', format: '3D' }),
            item({ uuid: 'b', originaltitle: 'Old', intheaters: false }),
          ],
        },
      },
    };
    expect(parseCatalog(payload).map((m) => m.originalTitle)).toEqual(['Up']);
  });

  it('throws on an unexpected payload', () => {
    expect(() => parseCatalog({ data: null })).toThrow();
  });

  it('reports HTTP errors', async () => {
    const fetchFn = jest.fn(() => Promise.resolve({ ok: false, status: 503 } as Response));
    await expect(nos.fetchMovies(fetchFn as unknown as typeof fetch)).rejects.toThrow(
      'NOS Cinemas returned 503',
    );
  });
});

describe('imageUrl', () => {
  it('makes URLs absolute, https and encoded', () => {
    const base = 'https://www.cinemas.nos.pt';
    expect(imageUrl('/content/dam/A Movie.jpg', base)).toBe(
      'https://www.cinemas.nos.pt/content/dam/A%20Movie.jpg',
    );
    expect(imageUrl('http://cdn.x/p.jpg')).toBe('https://cdn.x/p.jpg');
    expect(imageUrl('//cdn.x/p.jpg')).toBe('https://cdn.x/p.jpg');
    expect(imageUrl('https://cdn.x/A%20B.jpg')).toBe('https://cdn.x/A%20B.jpg');
    expect(imageUrl('/relative.jpg')).toBeNull();
    expect(imageUrl(null)).toBeNull();
  });
});
