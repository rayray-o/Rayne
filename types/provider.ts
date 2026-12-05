import type {
  MediaDetails,
  MediaDetailsOptions,
  MediaPage,
  MediaSearchOptions,
  MediaSummary,
  MediaTrendingOptions,
  MediaType,
} from "@/types/media";
import type { TrackingEntry, TrackingProgressUpdate } from "@/types/tracking";

/**
 * Contract for legal metadata/catalogue providers.
 * Implementations return provider-neutral models so UI components never need
 * to know whether a title came from TMDB, AniList, MAL, or a configured API.
 */
export interface MediaProvider {
  readonly id: string;
  readonly displayName: string;

  search(query: string, options?: MediaSearchOptions): Promise<MediaPage>;
  getTrending(options?: MediaTrendingOptions): Promise<MediaPage>;
  getDetails(
    type: MediaType,
    providerMediaId: string | number,
    options?: MediaDetailsOptions,
  ): Promise<MediaDetails>;
}

/** Optional contract for a provider that exposes a curated home feed. */
export interface FeaturedMediaProvider extends MediaProvider {
  getFeatured(options?: MediaTrendingOptions): Promise<MediaSummary[]>;
}


/** Optional progress-sync contract for tracking services such as AniList/MAL. */
export interface MediaTrackingProvider {
  readonly id: string;
  readonly displayName: string;
  getMyEntries(kind?: "anime" | "manga"): Promise<TrackingEntry[]>;
  updateProgress(update: TrackingProgressUpdate): Promise<TrackingEntry>;
}
