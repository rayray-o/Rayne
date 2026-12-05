import type {
  CastMember,
  MediaDetails,
  MediaPage,
  MediaSeason,
  MediaSearchOptions,
  MediaSummary,
  MediaTrailer,
  MediaTrendingOptions,
  MediaType,
} from "@/types/media";
import type { MediaProvider } from "@/types/provider";

const TMDB_API_ROOT = "https://api.themoviedb.org/3";
const TMDB_IMAGE_ROOT = "https://image.tmdb.org/t/p";
const DEFAULT_LANGUAGE = "en-US";

type TmdbImageSize = "w185" | "w342" | "w500" | "w780" | "original";
type CacheMode = "revalidate" | "no-store";

interface TmdbListResponse {
  page?: number;
  total_pages?: number;
  total_results?: number;
  results?: TmdbSearchItem[];
}

interface TmdbSearchItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  genres?: Array<{ id: number; name: string }>;
  adult?: boolean;
}

interface TmdbVideo {
  name?: string;
  site?: string;
  key?: string;
  type?: string;
  official?: boolean;
}

interface TmdbCastMember {
  id: number;
  name?: string;
  character?: string;
  profile_path?: string | null;
  order?: number;
}

interface TmdbSeason {
  id: number;
  name?: string;
  season_number?: number;
  episode_count?: number;
  poster_path?: string | null;
  overview?: string;
  air_date?: string | null;
}

interface TmdbDetailsResponse extends TmdbSearchItem {
  tagline?: string;
  status?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  genres?: Array<{ id: number; name: string }>;
  credits?: { cast?: TmdbCastMember[] };
  videos?: { results?: TmdbVideo[] };
  seasons?: TmdbSeason[];
  homepage?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
}

export class TmdbConfigurationError extends Error {
  constructor() {
    super("TMDB is not configured. Add TMDB_API_READ_ACCESS_TOKEN or TMDB_API_KEY to the server environment.");
    this.name = "TmdbConfigurationError";
  }
}

export class TmdbApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "TmdbApiError";
    this.status = status;
  }
}

export function hasTmdbCredentials(): boolean {
  return Boolean(
    process.env.TMDB_API_READ_ACCESS_TOKEN?.trim() ||
      process.env.TMDB_API_KEY?.trim(),
  );
}

function imageUrl(path: string | null | undefined, size: TmdbImageSize): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_ROOT}/${size}${path}`;
}

function normalizeType(value: string | undefined): MediaType | null {
  if (value === "movie" || value === "tv") return value;
  return null;
}

function resolveTitle(item: TmdbSearchItem): string {
  return item.title?.trim() || item.name?.trim() || "Untitled";
}

function resolveOriginalTitle(item: TmdbSearchItem): string {
  return (
    item.original_title?.trim() ||
    item.original_name?.trim() ||
    resolveTitle(item)
  );
}

function resolveReleaseDate(item: TmdbSearchItem): string | null {
  const date = item.release_date || item.first_air_date;
  return date?.trim() ? date : null;
}

function normalizeMedia(
  item: TmdbSearchItem,
  type: MediaType,
  posterSize: TmdbImageSize = "w500",
): MediaSummary {
  const releaseDate = resolveReleaseDate(item);
  const year = releaseDate ? Number(releaseDate.slice(0, 4)) : null;

  return {
    id: `tmdb:${type}:${item.id}`,
    providerId: "tmdb",
    providerMediaId: String(item.id),
    type,
    title: resolveTitle(item),
    originalTitle: resolveOriginalTitle(item),
    overview: item.overview?.trim() || "",
    posterUrl: imageUrl(item.poster_path, posterSize),
    backdropUrl: imageUrl(item.backdrop_path, "w780"),
    releaseDate,
    year: year && Number.isFinite(year) ? year : null,
    voteAverage:
      typeof item.vote_average === "number" ? item.vote_average : null,
    voteCount: typeof item.vote_count === "number" ? item.vote_count : null,
    genres: (item.genres || []).map((genre) => genre.name).filter(Boolean),
    genreIds: item.genre_ids ?? [],
  };
}

function pickTrailer(videos: TmdbVideo[] = []): MediaTrailer | null {
  const candidates = videos.filter(
    (video) => video.site === "YouTube" && Boolean(video.key),
  );
  candidates.sort((a, b) => {
    const score = (video: TmdbVideo) =>
      (video.official ? 4 : 0) +
      (video.type === "Trailer" ? 2 : video.type === "Teaser" ? 1 : 0);
    return score(b) - score(a);
  });

  const selected = candidates[0];
  if (!selected?.key) return null;

  return {
    name: selected.name || "Trailer",
    site: selected.site || "YouTube",
    key: selected.key,
    type: selected.type || "Trailer",
    official: Boolean(selected.official),
    url: `https://www.youtube.com/watch?v=${encodeURIComponent(selected.key)}`,
  };
}

function normalizeCast(cast: TmdbCastMember[] = []): CastMember[] {
  return cast.slice(0, 20).map((member) => ({
    id: String(member.id),
    name: member.name?.trim() || "Unknown cast member",
    character: member.character?.trim() || "",
    profileUrl: imageUrl(member.profile_path, "w185"),
    order: typeof member.order === "number" ? member.order : 999,
  }));
}

function normalizeSeasons(seasons: TmdbSeason[] = []): MediaSeason[] {
  return seasons
    .filter((season) => typeof season.season_number === "number")
    .map((season) => ({
      id: String(season.id),
      name: season.name?.trim() || `Season ${season.season_number}`,
      seasonNumber: season.season_number ?? 0,
      episodeCount: season.episode_count ?? 0,
      posterUrl: imageUrl(season.poster_path, "w342"),
      overview: season.overview?.trim() || "",
      airDate: season.air_date || null,
    }));
}

async function tmdbRequest<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined>,
  cacheMode: CacheMode,
): Promise<T> {
  const bearerToken = process.env.TMDB_API_READ_ACCESS_TOKEN?.trim();
  const apiKey = process.env.TMDB_API_KEY?.trim();

  if (!bearerToken && !apiKey) throw new TmdbConfigurationError();

  const url = new URL(`${TMDB_API_ROOT}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  if (!bearerToken && apiKey) url.searchParams.set("api_key", apiKey);

  const init: RequestInit & { next?: { revalidate: number } } = {
    headers: {
      Accept: "application/json",
      ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
    },
  };

  if (cacheMode === "no-store") {
    init.cache = "no-store";
  } else {
    init.next = { revalidate: 3600 };
  }

  const response = await fetch(url, init);
  if (!response.ok) {
    const errorMessage = `TMDB request failed with status ${response.status}.`;
    throw new TmdbApiError(response.status, errorMessage);
  }

  return (await response.json()) as T;
}

class TmdbProvider implements MediaProvider {
  readonly id = "tmdb";
  readonly displayName = "The Movie Database";

  async getTrending(options: MediaTrendingOptions = {}): Promise<MediaPage> {
    const window = options.window ?? "week";
    const page = Math.max(1, Math.floor(options.page ?? 1));
    const response = await tmdbRequest<TmdbListResponse>(
      `/trending/all/${window}`,
      { page, language: options.language ?? DEFAULT_LANGUAGE },
      "revalidate",
    );

    const items = (response.results ?? [])
      .filter((item) => item.adult !== true)
      .flatMap((item) => {
        const type = normalizeType(item.media_type);
        return type ? [normalizeMedia(item, type)] : [];
      });

    return {
      items: items.slice(0, options.limit ?? items.length),
      page: response.page ?? page,
      totalPages: response.total_pages ?? 1,
      totalResults: response.total_results ?? items.length,
    };
  }

  async search(query: string, options: MediaSearchOptions = {}): Promise<MediaPage> {
    const cleanQuery = query.trim();
    if (!cleanQuery) {
      return { items: [], page: 1, totalPages: 0, totalResults: 0 };
    }

    const page = Math.max(1, Math.floor(options.page ?? 1));
    const response = await tmdbRequest<TmdbListResponse>(
      "/search/multi",
      {
        query: cleanQuery,
        page,
        include_adult: false,
        language: options.language ?? DEFAULT_LANGUAGE,
      },
      "no-store",
    );

    const items = (response.results ?? []).flatMap((item) => {
      const type = normalizeType(item.media_type);
      return type && item.adult !== true ? [normalizeMedia(item, type)] : [];
    });

    return {
      items,
      page: response.page ?? page,
      totalPages: response.total_pages ?? 1,
      totalResults: response.total_results ?? items.length,
    };
  }

  async getDetails(
    type: MediaType,
    providerMediaId: string | number,
    options: { language?: string } = {},
  ): Promise<MediaDetails> {
    const id = String(providerMediaId).trim();
    if (!/^\d+$/.test(id)) {
      throw new RangeError("TMDB media IDs must be numeric.");
    }

    const response = await tmdbRequest<TmdbDetailsResponse>(
      `/${type}/${id}`,
      {
        language: options.language ?? DEFAULT_LANGUAGE,
        append_to_response: "videos,credits,similar",
      },
      "revalidate",
    );

    const summary = normalizeMedia(response, type);
    const runtime =
      type === "movie"
        ? response.runtime ?? null
        : response.episode_run_time?.[0] ?? null;

    return {
      ...summary,
      backdropUrl: imageUrl(response.backdrop_path, "original"),
      tagline: response.tagline?.trim() || "",
      status: response.status || null,
      runtime,
      episodeRuntime: response.episode_run_time ?? [],
      cast: normalizeCast(response.credits?.cast),
      seasons: normalizeSeasons(response.seasons),
      trailer: pickTrailer(response.videos?.results),
      homepage: response.homepage || null,
      numberOfSeasons: response.number_of_seasons ?? null,
      numberOfEpisodes: response.number_of_episodes ?? null,
    };
  }
}

export const tmdbProvider: MediaProvider = new TmdbProvider();
