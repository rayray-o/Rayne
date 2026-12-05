# RAYNE — Zangetsu-inspired web port

RAYNE is a web-first reimplementation of Zangetsu's application structure and visual language using Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, and Vidstack.

This is not an official Zangetsu product. It does not copy the upstream Flutter implementation. The UI and data layer are being rebuilt for the browser, preserving the core app pattern while replacing mobile/TV-native APIs with web equivalents.

## Install and run

Requirements: Node.js 22+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set a server-side TMDB credential in `.env.local` for Movies & TV. AniList public metadata does not require a key:

```env
TMDB_API_READ_ACCESS_TOKEN=your_tmdb_read_access_token
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Never use a `NEXT_PUBLIC_` prefix for the TMDB token.

## Netlify

Connect the GitHub repository to Netlify. The build command is `npm run build`. Add the same environment variables in **Site configuration → Environment variables**, with the TMDB token marked secret, then trigger a fresh deploy.

## Implemented in this web-port pass

- Responsive application shell: compact desktop rail, mobile floating glass dock, top bar, persistent app-level state, and animated screen transitions.
- Content modes: Anime, Movies & TV, Manga, and Novels.
- Home discovery: full-artwork featured carousel, five-second rotation, motion transitions, poster shelves, and Continue Watching progress.
- AniList-backed Anime trending/search/detail metadata, plus TMDB-backed Movies & TV trending, multi-search, cast, trailer link, and season summaries.
- Detail overlay with Overview and Episodes/Seasons tabs.
- My List, History, Schedule, and Settings screens.
- Personal playback-source manager for user-owned or otherwise authorised HLS and MP4 endpoints.
- Vidstack player with hls.js support for HLS streams, adaptive media controls, and local progress saving.
- Local manga page-image reader and TXT/HTML novel reader. Files are read in the browser and are not uploaded.
- Local browser persistence for saved titles, history, preferences, and user-configured playback links.

## Not yet feature-complete

This is a substantial UI and browser-workflow pass, not a claim of complete parity with every native Zangetsu feature. The following still need separate implementation and testing: AniList/MAL OAuth and account sync (AniList public anime catalogue is implemented; account/list synchronisation is not yet wired); a catalogue/add-on registry for authorised providers; Stremio-compatible catalogue and link handling; cloud accounts and profile sync; downloads and offline playback; episode-level metadata and queueing; subtitle track management; TV/D-pad and phone-remote companion support; notifications/subscriptions; advanced EPUB/CBZ reading, translation and TTS; watch-together; and platform-specific native player features such as Android decoder selection and native picture-in-picture controls.

The provider boundary is intentional: RAYNE accepts personal or authorised media endpoints. It does not bundle scrapers for unlicensed streaming sites or execute arbitrary third-party JavaScript extensions in the browser. Repository/extension support should use reviewed, permissioned adapters and provider manifests rather than blindly executing downloaded code.

## Upstream reference and license

Reference project: [Spyou/Zangetsu](https://github.com/Spyou/Zangetsu). The upstream repository is licensed under GPL-3.0. This web implementation is a new TypeScript/CSS implementation and does not copy the upstream Dart source. Keep the upstream attribution and review the upstream licence before adapting any upstream source code or assets. If upstream code is copied or adapted, comply with GPL-3.0 requirements, including applicable source and notice obligations.

Zangetsu itself describes the app as a tracking/management tool and places responsibility for third-party services and extensions on users. RAYNE follows the same separation between metadata, tracking, and playback.

## Player notes

Vidstack's React documentation currently recommends Video.js 10 for brand-new projects and describes Vidstack as security-only maintenance through January 2028. This project retains Vidstack because it was part of the agreed RAYNE stack. HLS playback uses hls.js; HLS resources must provide the appropriate CORS headers for browser playback.

## TMDB attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

See `/credits` for the TMDB credit and links.
