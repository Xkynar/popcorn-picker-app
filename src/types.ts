/** A movie from the NOS Cinemas catalog. */
export interface Movie {
  id: string;
  originalTitle: string;
  /** Portuguese title, when NOS has one. */
  title: string | null;
  releaseDate: Date;
  genre: string | null;
  classification: string | null;
  duration: string | null;
  synopsis: string | null;
  posterUrl: string | null;
  /** Wide image, for the hero card. */
  backdropUrl: string | null;
  trailerUrl: string | null;
}

/** Rotten Tomatoes scores for a movie. */
export interface Rating {
  criticsScore: number | null;
  audienceScore: number | null;
  certifiedFresh: boolean;
  url: string;
  /** Rotten Tomatoes poster, used when NOS has none or it fails to load. */
  posterUrl: string | null;
}

export interface MovieWithRating {
  movie: Movie;
  rating: Rating | null;
}
