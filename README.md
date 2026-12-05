# RAYNE Web

A Next.js App Router foundation for **RAYNE**, a dark, cinematic media discovery and library application.

## Stack

- Next.js 16.5 + React 19.3 + TypeScript
- Tailwind CSS 3.4 (kept on the v3 LTS line because this project uses a conventional `tailwind.config.ts`)
- Framer Motion 15
- TMDB server-side metadata adapter

## Run locally

Use Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Add one TMDB credential to `.env.local`:

```env
TMDB_API_READ_ACCESS_TOKEN=your_tmdb_api_read_access_token
# Or use the v3 API key instead:
# TMDB_API_KEY=your_tmdb_v3_api_key

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

The preferred credential is the TMDB API Read Access Token, sent as a server-side `Authorization: Bearer` header. The v3 API key is supported as a fallback. Neither variable uses the `NEXT_PUBLIC_` prefix, so the credential is not intentionally exposed to browser bundles.

In Vercel, add the same variables under **Project → Settings → Environment Variables**, then redeploy.

## Project structure

```text
rayne-web/
├── app/
│   ├── api/
│   │   ├── discover/trending/route.ts
│   │   ├── media/[type]/[id]/route.ts
│   │   └── search/route.ts
│   ├── credits/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   ├── manifest.ts
│   ├── opengraph-image.tsx
│   └── page.tsx
├── components/
│   ├── brand/
│   ├── discovery/
│   ├── media/
│   ├── navigation/
│   └── player/
├── features/
│   ├── details/
│   └── library/
├── hooks/
├── lib/
│   ├── providers/
│   └── utils/
├── public/brand/
├── types/
│   ├── media.ts
│   ├── playback.ts
│   ├── provider.ts
│   └── tracking.ts
├── tailwind.config.ts
└── package.json
```

## Current implementation scope

This bundle completes repository analysis and the Step 2 project foundation:

- RAYNE SVG wordmark/icon and root metadata, Open Graph image, manifest, and favicon.
- Extracted Zangetsu default theme tokens, typography scale, glass treatment, poster ratios, and transition timings.
- `MediaProvider` interface and a TMDB adapter for trending, multi-search, details, cast, seasons, ratings, posters, backdrops, and YouTube trailer metadata.
- Separate `MediaTrackingProvider` and `PlaybackSource` contracts so AniList/MAL progress sync and authorized HLS/MP4 playback do not get mixed into metadata requests.
- Server-side API routes:
  - `GET /api/discover/trending?window=week&page=1`
  - `GET /api/search?q=...`
  - `GET /api/media/movie/:id`
  - `GET /api/media/tv/:id`
- TMDB credentials stay on the server. No unauthorized stream sources, scrapers, or streaming catalogue providers are included.

The current homepage is a branded integration-ready entry screen. The full responsive navigation, hero carousel, horizontal shelves, detail experience, media player, and local library belong to the next UI implementation phases.

## Repository design extraction

Source inspected: [Spyou/Zangetsu](https://github.com/Spyou/Zangetsu), especially:

- `lib/core/theme/app_colors.dart`
- `lib/core/theme/app_text.dart`
- `lib/core/theme/app_theme.dart`
- `lib/core/ui/frosted_surface.dart`
- `lib/core/ui/featured_hero.dart`
- `lib/core/ui/featured_carousel.dart`
- `lib/core/ui/poster_card.dart`
- `lib/features/shell/root_shell.dart`
- `lib/features/shell/root_shell_tv.dart`
- `lib/features/home/home_screen.dart`
- `lib/features/home/home_rows_slivers.dart`
- `lib/features/detail/detail_screen.dart`

### Original defaults captured

| Token | Value |
|---|---|
| Background | `#0B0B0F` |
| Surface | `#16161C` |
| Elevated surface | `#20212A` |
| Primary text | `#FFFFFF` |
| Secondary text | `#A7A7B2` |
| Tertiary text | `#6E6E78` |
| Hairline | `rgba(255,255,255,0.08)` |
| Accent | `#FF4D57` |
| Accent soft | 15% accent opacity |
| Main backdrop blur | 18px |
| Navigation blur | 14px |
| Navigation fill | 55% surface opacity |
| Glass highlight | 7% white |
| Glass edge | 14% white |
| Glass shadow | `0 6px 24px rgba(0,0,0,.35)` |
| Hero radius | 28px |
| Poster radius | 12px |
| Floating dock radius | 26px |
| Poster art ratio | 2:3 |
| Landscape art ratio | 16:9 |

Default type scale: 32/22/17/15/13/12px, weights 700/600/600/400/500/700. The source defaults to the platform system font.

The phone shell uses a floating frosted navigation capsule. The TV shell uses an icon rail that expands to a labelled drawer (224px expanded; 74px collapsed). Both preserve tab instances with an indexed stack. The home view is assembled from a featured carousel, reusable content rows, and poster cards.

Important source motion values include a 200ms ease-out tab entrance, 240ms navigation movement, 300ms hero-art crossfade, 650ms cinematic carousel fade, 750ms parallax page movement, and 120ms poster press scaling to 0.97. The hero carousel auto-advances every five seconds. Loading artwork uses a 1.5s shimmer.

### Porting decisions

- RAYNE will use the floating glass capsule on mobile, a compact rail on tablet, and an expandable sidebar on desktop.
- Live backdrop blur is reserved for fixed chrome and overlays. Scrolling cards use translucent fills to avoid a layer of expensive blur effects across long shelves.
- The persistent-screen principle will be retained so changing tabs does not reset scroll state.
- Media models are provider-neutral. UI components should consume `MediaSummary` / `MediaDetails`, not raw provider responses.
- The current implementation is a clean TypeScript reimplementation of extracted design behaviour; it does not include the upstream Dart source files.

## Legal provider boundaries

`MediaProvider` is the integration point for metadata and catalogue providers. TMDB is implemented. AniList, MAL, and custom user-configured endpoints can be added by implementing the same interface and registering the adapter in `lib/providers/index.ts`.

Actual playback is deliberately separate from metadata. `types/playback.ts` defines the user-authorized HLS `.m3u8` / MP4 source contract for the later Vidstack player. `types/tracking.ts` and `MediaTrackingProvider` define a separate progress-sync boundary for AniList/MAL adapters. No third-party source discovery or scraping is bundled here.

## TMDB attribution

TMDB's current API FAQ requires the approved TMDB logo and this exact notice in an About/Credits area:

> This product uses the TMDB API but is not endorsed or certified by TMDB.

The `/credits` page contains the notice and links to TMDB. The logo is loaded unmodified from TMDB's official asset host. Keep the logo less prominent than RAYNE's brand. TMDB says its free developer API is for non-commercial use with attribution; commercial use requires contacting TMDB about licensing. Review the [TMDB API FAQ](https://developer.themoviedb.org/docs/faq) and [logo/attribution guidance](https://www.themoviedb.org/about/logos-attribution) before public deployment.

## Upstream license note

The inspected Zangetsu repository is marked GPL-3.0. This project reimplements the extracted visual system and architecture in new TypeScript/CSS rather than copying its Dart implementation. If you later copy or adapt upstream source code, review the repository's GPL-3.0 terms and preserve any required notices and corresponding-source obligations.
