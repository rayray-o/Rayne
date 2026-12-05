import type { MediaProvider } from "@/types/provider";
import { tmdbProvider } from "@/lib/providers/tmdb";

/** Small registry keeps screens independent from individual API vendors. */
export class MediaProviderRegistry {
  private readonly providers = new Map<string, MediaProvider>();

  constructor(initialProviders: MediaProvider[] = []) {
    initialProviders.forEach((provider) => this.register(provider));
  }

  register(provider: MediaProvider): void {
    if (!provider.id.trim()) {
      throw new Error("A media provider must have a non-empty id.");
    }
    this.providers.set(provider.id, provider);
  }

  get(providerId: string): MediaProvider | undefined {
    return this.providers.get(providerId);
  }

  list(): MediaProvider[] {
    return Array.from(this.providers.values());
  }
}

export const mediaProviders = new MediaProviderRegistry([tmdbProvider]);
export { tmdbProvider };
