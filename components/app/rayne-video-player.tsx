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

export function RayneVideoPlayer({
  title,
  src,
  mimeType,
  poster,
  onProgress,
}: RayneVideoPlayerProps) {
  const lastProgressWrite = useRef(0);
  const durationRef = useRef(0);

  const onProviderChange = useCallback(
    (provider: MediaProviderAdapter | null) => {
      if (provider && isHLSProvider(provider)) {
        provider.library = HLS;

        provider.config = {
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 30,
        };
      }
    },
    [],
  );

  const onDurationChange = useCallback((duration: number) => {
    durationRef.current = duration;
  }, []);

  const onTimeUpdate = useCallback(
    (detail: { currentTime: number }) => {
      const now = Date.now();

      if (now - lastProgressWrite.current < 5000) {
        return;
      }

      const currentTime = detail.currentTime;
      const duration = durationRef.current;

      if (!Number.isFinite(currentTime) || currentTime < 0) {
        return;
      }

      if (!Number.isFinite(duration) || duration <= 0) {
        return;
      }

      lastProgressWrite.current = now;
      onProgress(currentTime, duration);
    },
    [onProgress],
  );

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
        onDurationChange={onDurationChange}
        onTimeUpdate={onTimeUpdate}
      >
        <MediaProvider />
        <DefaultVideoLayout icons={defaultLayoutIcons} />
      </MediaPlayer>
    </div>
  );
}
