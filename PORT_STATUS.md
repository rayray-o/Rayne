# RAYNE port status

## Delivered in this bundle

- [x] Responsive Next.js shell with mobile glass dock and desktop rail
- [x] Mode switching for Anime, Movies & TV, Manga, and Novels
- [x] AniList public Anime catalogue/search/details API
- [x] TMDB Movies & TV catalogue/search/details API
- [x] Featured artwork carousel and horizontally scrolling media shelves
- [x] TMDB trending/search/detail API wiring
- [x] Detail overlay, overview, cast, trailer, seasons
- [x] Local My List and Continue Watching / History
- [x] Schedule and settings surfaces
- [x] User-configured authorised HLS/MP4 sources
- [x] Vidstack + hls.js playback
- [x] Local image-page manga reader and TXT/HTML novel reader

## Remaining for fuller parity

- [ ] AniList/MAL authentication and live tracking sync
- [ ] Authorised provider/add-on repository manager and source adapters
- [ ] Stremio manifest/catalogue/stream/subtitle integration where permitted
- [ ] Profile switching, account/cloud sync, backup/restore
- [ ] Episode details, episode player route, queue and next/previous controls
- [ ] Downloads, download queue, offline library
- [ ] Subtitles, audio-track and quality menus
- [ ] Notifications and subscribed-title alerts
- [ ] Full Manga/Novel source API adapters, CBZ/EPUB import, reader preferences, TTS, translation
- [ ] Watch-together and TV companion remote
- [ ] TV/D-pad layout, accessibility/focus testing, casting and native-platform equivalents

## Validation

The TypeScript/TSX files passed TypeScript transpile syntax checks in the generation environment. A full `npm install`, `npm run typecheck`, `npm run lint`, and `npm run build` were **not** run because dependencies could not be installed in this environment. Run those commands after extracting the bundle and installing dependencies; fix any compiler/runtime issues revealed before treating it as production-ready.
