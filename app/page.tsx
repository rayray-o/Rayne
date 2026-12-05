import { RayneApp } from "@/components/app/rayne-app";
import { anilistProvider } from "@/lib/providers/anilist";
import { hasTmdbCredentials } from "@/lib/providers/tmdb";
import type { MediaSummary } from "@/types/media";

export const dynamic = "force-dynamic";

async function loadAnimeFeed(): Promise<MediaSummary[]> {
  try {
    const result = await anilistProvider.getTrending(1, 30);
    return result.items;
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [initialItems, metadataConnected] = await Promise.all([
    loadAnimeFeed(),
    Promise.resolve(hasTmdbCredentials()),
  ]);

  return <RayneApp initialItems={initialItems} metadataConnected={metadataConnected} />;
}
