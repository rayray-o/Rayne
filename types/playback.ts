/**
 * A playback source must be supplied by an authorized provider or configured
 * by the user with permission to access the media. Metadata providers do not
 * automatically grant playback rights or return playable video URLs.
 */
export type PlaybackMimeType =
  | "application/vnd.apple.mpegurl"
  | "application/x-mpegURL"
  | "video/mp4";

export interface PlaybackSource {
  id: string;
  label: string;
  url: string;
  mimeType: PlaybackMimeType;
  /** Optional language label for audio/subtitle source menus. */
  language?: string;
  /** Optional authorization headers from a trusted server-side source. */
  headers?: Record<string, string>;
}
