import type { CastMember, MediaDetails, MediaPage, MediaSummary } from "@/types/media";

const ANILIST_GRAPHQL = "https://graphql.anilist.co";

interface AniListTitle {
  romaji?: string | null;
  english?: string | null;
  native?: string | null;
}
interface AniListDate { year?: number | null; month?: number | null; day?: number | null }
interface AniListImage { large?: string | null; extraLarge?: string | null }
interface AniListCharacterEdge {
  characterRole?: string;
  node?: { id?: number; name?: { full?: string | null } };
}
interface AniListMedia {
  id: number;
  title?: AniListTitle;
  description?: string | null;
  coverImage?: AniListImage;
  bannerImage?: string | null;
  startDate?: AniListDate;
  endDate?: AniListDate;
  averageScore?: number | null;
  popularity?: number | null;
  episodes?: number | null;
  duration?: number | null;
  format?: string | null;
  status?: string | null;
  genres?: string[] | null;
  trailer?: { id?: string | null; site?: string | null } | null;
  characters?: { edges?: AniListCharacterEdge[] };
  isAdult?: boolean;
}
interface AniListResponse<T> { data?: T; errors?: Array<{ message?: string }> }

const SUMMARY_FIELDS = `
  id
  title { romaji english native }
  description(asHtml: false)
  coverImage { large extraLarge }
  bannerImage
  startDate { year month day }
  averageScore
  popularity
  episodes
  duration
  format
  status
  genres
  isAdult
`;

function dateString(date?: AniListDate): string | null {
  if (!date?.year) return null;
  if (date.month && date.day) {
    return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
  }
  return String(date.year);
}

function normalizeSummary(item: AniListMedia): MediaSummary {
  const title = item.title?.english?.trim() || item.title?.romaji?.trim() || item.title?.native?.trim() || "Untitled anime";
  const cover = item.coverImage?.extraLarge || item.coverImage?.large || null;
  const releaseDate = dateString(item.startDate);
  return {
    id: `anilist:tv:${item.id}`,
    providerId: "anilist",
    providerMediaId: String(item.id),
    type: "tv",
    title,
    originalTitle: item.title?.romaji?.trim() || item.title?.native?.trim() || title,
    overview: (item.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
    posterUrl: cover,
    backdropUrl: item.bannerImage || cover,
    releaseDate,
    year: item.startDate?.year ?? null,
    voteAverage: typeof item.averageScore === "number" ? item.averageScore / 10 : null,
    voteCount: null,
    genres: (item.genres || []).filter(Boolean),
    genreIds: [],
  };
}

async function anilistRequest<T>(query: string, variables: Record<string, unknown>, revalidate = 1800): Promise<T> {
  const response = await fetch(ANILIST_GRAPHQL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate },
  });
  if (!response.ok) throw new Error(`AniList request failed (${response.status}).`);
  const payload = (await response.json()) as AniListResponse<T>;
  if (payload.errors?.length) throw new Error(payload.errors[0]?.message || "AniList returned an error.");
  if (!payload.data) throw new Error("AniList returned no data.");
  return payload.data;
}

export const anilistProvider = {
  async getTrending(page = 1, perPage = 30): Promise<MediaPage> {
    const query = `query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { currentPage lastPage total }
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ${SUMMARY_FIELDS} }
      }
    }`;
    const data = await anilistRequest<{ Page: { pageInfo?: { currentPage?: number; lastPage?: number; total?: number }; media?: AniListMedia[] } }>(query, { page, perPage });
    const info = data.Page.pageInfo;
    return {
      items: (data.Page.media || []).filter((item) => item.isAdult !== true).map(normalizeSummary),
      page: info?.currentPage ?? page,
      totalPages: info?.lastPage ?? 1,
      totalResults: info?.total ?? (data.Page.media || []).length,
    };
  },

  async search(queryText: string, page = 1, perPage = 30): Promise<MediaPage> {
    const clean = queryText.trim();
    if (!clean) return { items: [], page: 1, totalPages: 0, totalResults: 0 };
    const query = `query ($search: String, $page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { currentPage lastPage total }
        media(type: ANIME, search: $search, sort: SEARCH_MATCH, isAdult: false) { ${SUMMARY_FIELDS} }
      }
    }`;
    const data = await anilistRequest<{ Page: { pageInfo?: { currentPage?: number; lastPage?: number; total?: number }; media?: AniListMedia[] } }>(query, { search: clean, page, perPage }, 0);
    const info = data.Page.pageInfo;
    return {
      items: (data.Page.media || []).filter((item) => item.isAdult !== true).map(normalizeSummary),
      page: info?.currentPage ?? page,
      totalPages: info?.lastPage ?? 1,
      totalResults: info?.total ?? (data.Page.media || []).length,
    };
  },

  async getDetails(idValue: string | number): Promise<MediaDetails> {
    const id = Number(idValue);
    if (!Number.isInteger(id) || id <= 0) throw new RangeError("AniList media IDs must be positive integers.");
    const query = `query ($id: Int) {
      Media(id: $id, type: ANIME) {
        ${SUMMARY_FIELDS}
        endDate { year month day }
        trailer { id site }
        characters(sort: ROLE, page: 1, perPage: 20) { edges { characterRole node { id name { full } } } }
      }
    }`;
    const data = await anilistRequest<{ Media: AniListMedia & { endDate?: AniListDate } }>(query, { id }, 1800);
    const media = data.Media;
    const summary = normalizeSummary(media);
    const cast: CastMember[] = (media.characters?.edges || []).flatMap((edge) => edge.node?.id ? [{
      id: String(edge.node.id),
      name: edge.node.name?.full || "Unknown character",
      character: edge.characterRole || "Character",
      profileUrl: null,
      order: 999,
    }] : []);
    const trailer = media.trailer?.id && media.trailer.site?.toLowerCase() === "youtube"
      ? { name: "Trailer", site: "YouTube", key: media.trailer.id, type: "Trailer", official: false, url: `https://www.youtube.com/watch?v=${encodeURIComponent(media.trailer.id)}` }
      : null;
    return {
      ...summary,
      tagline: "",
      status: media.status || null,
      runtime: media.duration ?? null,
      episodeRuntime: media.duration ? [media.duration] : [],
      cast,
      seasons: typeof media.episodes === "number" ? [{
        id: `anilist-season-${id}`,
        name: "Episodes",
        seasonNumber: 1,
        episodeCount: media.episodes,
        posterUrl: summary.posterUrl,
        overview: "AniList supplies the episode count. Episode-specific playback links come from a provider you configure.",
        airDate: dateString(media.startDate),
      }] : [],
      trailer,
      homepage: null,
      numberOfSeasons: null,
      numberOfEpisodes: media.episodes ?? null,
    };
  },
};
