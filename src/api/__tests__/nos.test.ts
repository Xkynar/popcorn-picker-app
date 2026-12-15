import { imageUrl, parseCatalog, parseMovie } from '../nos';

const item = (overrides: Record<string, unknown> = {}) => ({
  uuid: 'a',
  originaltitle: 'Up',
  title: 'Up - Altamente!',
  releasedate: '2009-09-10T00:00',
  intheaters: true,
  genre: 'Animação',
  portraitimages: { path: '/content/dam/up.jpg' },
  synopsis: { plaintext: 'Balloons.' },
  ...overrides,
});

describe('parseMovie', () => {
  it('maps fields and makes the poster URL absolute', () => {
    const movie = parseMovie(item())!;
    expect(movie.title).toBe('Up - Altamente!');
    expect(movie.releaseDate.getFullYear()).toBe(2009);
    expect(movie.posterUrl).toBe('https://www.cinemas.nos.pt/content/dam/up.jpg');
    expect(movie.synopsis).toBe('Balloons.');
  });

  it('keeps absolute poster URLs', () => {
    const movie = parseMovie(item({ portraitimages: { path: 'https://cdn.x/p.jpg' } }))!;
    expect(movie.posterUrl).toBe('https://cdn.x/p.jpg');
  });

  it('skips items without the required fields', () => {
    expect(parseMovie(item({ uuid: null }))).toBeNull();
    expect(parseMovie(item({ releasedate: 'garbage' }))).toBeNull();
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
});

describe('imageUrl', () => {
  it('makes URLs absolute, https and encoded', () => {
    expect(imageUrl('/content/dam/A Movie.jpg')).toBe(
      'https://www.cinemas.nos.pt/content/dam/A%20Movie.jpg',
    );
    expect(imageUrl('http://cdn.x/p.jpg')).toBe('https://cdn.x/p.jpg');
    expect(imageUrl('//cdn.x/p.jpg')).toBe('https://cdn.x/p.jpg');
    expect(imageUrl('https://cdn.x/A%20B.jpg')).toBe('https://cdn.x/A%20B.jpg');
    expect(imageUrl(null)).toBeNull();
  });

  it('reads AEM-style image references and falls back to the landscape image', () => {
    expect(parseMovie(item({ portraitimages: { _publishUrl: 'https://p/x.jpg' } }))!.posterUrl).toBe(
      'https://p/x.jpg',
    );
    expect(
      parseMovie(item({ portraitimages: null, landscapeimages: { _path: '/content/l.jpg' } }))!
        .posterUrl,
    ).toBe('https://www.cinemas.nos.pt/content/l.jpg');
  });
});
