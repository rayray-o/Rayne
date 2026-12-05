export type MediaType = "movie" | "tv";

export interface MediaSummary {
  /** Stable provider-scoped identifier, for example "tmdb:movie:550". */
  id: string;
  providerId: string;
  providerMediaId: string;
  type: MediaType;
  title: string;
  originalTitle: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseDate: string | null;
  year: number | null;
  voteAverage: number | null;
  voteCount: number | null;
  genres: string[];
  /** TMDB genre identifiers, retained for mode-specific catalogue filtering. */
  genreIds?: number[];
}

export interface MediaPage {
  items: MediaSummary[];
  page: number;
  totalPages: number;
  totalResults: number;
}

export interface CastMember {
  id: string;
  name: string;
  character: string;
  profileUrl: string | null;
  order: number;
}

export interface MediaSeason {
  id: string;
  name: string;
  seasonNumber: number;
  episodeCount: number;
  posterUrl: string | null;
  overview: string;
  airDate: string | null;
}

export interface MediaTrailer {
  name: string;
  site: "YouTube" | "Vimeo" | string;
  key: string;
  type: string;
  official: boolean;
  url: string;
}

export interface MediaDetails extends MediaSummary {
  tagline: string;
  status: string | null;
  runtime: number | null;
  episodeRuntime: number[];
  cast: CastMember[];
  seasons: MediaSeason[];
  trailer: MediaTrailer | null;
  homepage: string | null;
  numberOfSeasons: number | null;
  numberOfEpisodes: number | null;
}

export interface MediaSearchOptions {
  page?: number;
  language?: string;
}

export interface MediaTrendingOptions {
  window?: "day" | "week";
  page?: number;
  language?: string;
  limit?: number;
}

export interface MediaDetailsOptions {
  language?: string;
}
