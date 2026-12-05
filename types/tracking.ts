/**
 * Provider-neutral progress tracking contracts for services such as AniList
 * or MyAnimeList. Authentication and provider IDs stay inside their adapters.
 */

export type TrackingMediaKind = "anime" | "manga";

export type TrackingStatus =
  | "current"
  | "planning"
  | "completed"
  | "paused"
  | "dropped"
  | "repeating";

export interface TrackingEntry {
  id: string;
  providerId: string;
  providerMediaId: string;
  kind: TrackingMediaKind;
  title: string;
  status: TrackingStatus;
  progress: number;
  totalProgress: number | null;
  score: number | null;
  updatedAt: string | null;
}

export interface TrackingProgressUpdate {
  providerMediaId: string;
  kind: TrackingMediaKind;
  status?: TrackingStatus;
  progress?: number;
  score?: number | null;
}
