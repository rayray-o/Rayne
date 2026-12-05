"use client";

import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";

import HLS from "hls.js";
import {
  isHLSProvider,
  MediaPlayer,
  MediaProvider,
  type MediaProviderAdapter,
} from "@vidstack/react";
import {
  defaultLayoutIcons,
  DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";
import { useCallback, useRef } from "react";

type RayneVideoPlayerProps = {
  title: string;
  src: string;
  mimeType: "application/vnd.apple.mpegurl" | "video/mp4";
  poster?: string;
  onProgress: (position: number, duration: number) => void;
};

/**
 * Vidstack player for user-owned or otherwise authorised HLS/MP4 endpoints.
 * HLS is handled by hls.js where Media Source Extensions are available and by
 * the browser's native HLS implementation where appropriate.
 */
export function RayneVideoPlayer({
  title,
  src,
  mimeType,
  poster,
  onProgress,
}: RayneVideoPlayerProps) {
  const lastProgressWrite = useRef(0);

  const onProviderChange = useCallback((provider: MediaProviderAdapter | null) => {
    if (provider && isHLSProvider(provider)) {
      provider.library = HLS;
      provider.config = {
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 30,
      };
    }
  }, []);

  const onTimeUpdate = useCallback((event: { detail?: { currentTime?: number; duration?: number } }) => {
    const now = Date.now();
    if (now - lastProgressWrite.current < 5000) return;
    const currentTime = event.detail?.currentTime;
    const duration = event.detail?.duration;
    if (typeof currentTime !== "number" || !Number.isFinite(currentTime)) return;
    if (typeof duration !== "number" || !Number.isFinite(duration) || duration <= 0) return;
    lastProgressWrite.current = now;
    onProgress(currentTime, duration);
  }, [onProgress]);

  return (
    <div className="rayne-vidstack-shell">
      <MediaPlayer
        className="rayne-vidstack"
        title={title}
        src={{ src, type: mimeType }}
        poster={poster}
        playsInline
        streamType="on-demand"
        preload="metadata"
        onProviderChange={onProviderChange}
        onTimeUpdate={onTimeUpdate}
      >
        <MediaProvider />
        <DefaultVideoLayout icons={defaultLayoutIcons} />
      </MediaPlayer>
    </div>
  );
}
