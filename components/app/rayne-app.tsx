"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { MediaDetails, MediaSummary } from "@/types/media";
import { RayneVideoPlayer } from "@/components/app/rayne-video-player";

type Screen = "home" | "search" | "library" | "history" | "sources" | "schedule" | "settings";
type Mode = "anime" | "movies" | "manga" | "novels";
type Stream = { id: string; mediaId: string; label: string; url: string; mimeType: "application/vnd.apple.mpegurl" | "video/mp4" };
type HistoryItem = { media: MediaSummary; position: number; duration: number; updatedAt: number };
type LocalPage = { name: string; url: string };

const STORAGE = {
  saved: "rayne:v2:saved",
  history: "rayne:v2:history",
  streams: "rayne:v2:streams",
  settings: "rayne:v2:settings",
};

const modes: { id: Mode; label: string; short: string }[] = [
  { id: "anime", label: "Anime", short: "ANIME" },
  { id: "movies", label: "Movies & TV", short: "MOVIES / TV" },
  { id: "manga", label: "Manga", short: "MANGA" },
  { id: "novels", label: "Novels", short: "NOVELS" },
];

const navItems: { id: Screen; label: string; icon: string }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "search", label: "Search", icon: "search" },
  { id: "library", label: "My List", icon: "bookmark" },
  { id: "history", label: "History", icon: "history" },
  { id: "sources", label: "Providers", icon: "layers" },
  { id: "schedule", label: "Schedule", icon: "calendar" },
  { id: "settings", label: "Settings", icon: "settings" },
];

function Glyph({ name, size = 20 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, ReactNode> = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M9 21v-7h6v7"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
    bookmark: <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/>,
    history: <><path d="M3 12a9 9 0 1 0 2.4-6.1L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.2 1-1.3 2.2-1.5-.5a7.8 7.8 0 0 1-1.5.9l-.3 1.6h-2.6l-.3-1.6a7.8 7.8 0 0 1-1.5-.9l-1.5.5-1.3-2.2 1.2-1a7.3 7.3 0 0 1 0-1.8l-1.2-1 1.3-2.2 1.5.5a7.8 7.8 0 0 1 1.5-.9l.3-1.6h2.6l.3 1.6a7.8 7.8 0 0 1 1.5.9l1.5-.5 1.3 2.2-1.2 1a7.3 7.3 0 0 1 0 1.7Z" transform="translate(-1 -1) scale(1.08)"/></>,
    play: <path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    back: <><path d="m15 18-6-6 6-6"/><path d="M9 12h12"/></>,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></>,
    external: <><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></>,
    playSmall: <path d="m9 6 9 6-9 6z"/>,
    filter: <><path d="M4 6h16M7 12h10M10 18h4"/></>,
    cloud: <><path d="M7 18a4 4 0 1 1 .5-8 5.5 5.5 0 0 1 10.7 1.5A3.5 3.5 0 0 1 18 18z"/></>,
  };
  return <svg {...common}>{paths[name] ?? <circle cx="12" cy="12" r="8"/>}</svg>;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be disabled */ }
}

function posterUrl(media: MediaSummary, size = "w342") {
  if (!media.posterUrl) return null;
  return media.posterUrl.replace(/\/w\d+\//, `/${size}/`);
}

function titleYear(media: MediaSummary) {
  return [media.year, media.type === "movie" ? "Film" : "Series"].filter(Boolean).join(" · ");
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

function PosterCard({ media, onOpen, saved, onToggleSaved, progress }: {
  media: MediaSummary;
  onOpen: (media: MediaSummary) => void;
  saved: boolean;
  onToggleSaved: (media: MediaSummary) => void;
  progress?: number;
}) {
  const image = posterUrl(media);
  return (
    <motion.article className="rayne-poster" whileTap={{ scale: 0.97 }} whileHover={{ y: -5 }} transition={{ duration: 0.16 }}>
      <button className="rayne-poster-art" onClick={() => onOpen(media)} aria-label={`Open ${media.title}`}>
        {image ? <img src={image} alt="" loading="lazy" /> : <span className="poster-fallback">{media.title.slice(0, 1)}</span>}
        <span className="poster-shade" />
        <span className="poster-open"><Glyph name="play" size={17}/></span>
        {typeof progress === "number" ? <span className="poster-progress"><i style={{ width: `${Math.max(0, Math.min(progress, 100))}%` }}/></span> : null}
      </button>
      <div className="rayne-poster-meta">
        <button className="poster-title" onClick={() => onOpen(media)} title={media.title}>{media.title}</button>
        <div className="poster-subline"><span>{titleYear(media)}</span><button className={`poster-save ${saved ? "is-saved" : ""}`} onClick={() => onToggleSaved(media)} aria-label={saved ? "Remove from My List" : "Add to My List"}><Glyph name="bookmark" size={15}/></button></div>
      </div>
    </motion.article>
  );
}

function MediaRow({ title, eyebrow, items, onOpen, savedIds, onToggleSaved, history }: {
  title: string;
  eyebrow?: string;
  items: MediaSummary[];
  onOpen: (media: MediaSummary) => void;
  savedIds: Set<string>;
  onToggleSaved: (media: MediaSummary) => void;
  history?: HistoryItem[];
}) {
  if (!items.length) return null;
  return (
    <section className="media-shelf">
      <div className="shelf-heading"><div>{eyebrow ? <p className="section-eyebrow">{eyebrow}</p> : null}<h2>{title}</h2></div><span className="shelf-count">{String(items.length).padStart(2, "0")}</span></div>
      <div className="shelf-track">
        {items.map((media) => {
          const entry = history?.find((h) => h.media.id === media.id);
          return <PosterCard key={media.id} media={media} onOpen={onOpen} saved={savedIds.has(media.id)} onToggleSaved={onToggleSaved} progress={entry && entry.duration > 0 ? (entry.position / entry.duration) * 100 : undefined}/>;
        })}
      </div>
    </section>
  );
}

function EmptyState({ icon, title, text, action, onAction }: { icon: string; title: string; text: string; action?: string; onAction?: () => void }) {
  return <div className="empty-state"><span className="empty-icon"><Glyph name={icon} size={24}/></span><h3>{title}</h3><p>{text}</p>{action && onAction ? <button className="rayne-button primary" onClick={onAction}>{action}</button> : null}</div>;
}

function Hero({ items, onOpen, savedIds, onToggleSaved }: { items: MediaSummary[]; onOpen: (media: MediaSummary) => void; savedIds: Set<string>; onToggleSaved: (media: MediaSummary) => void }) {
  const picks = items.slice(0, 5);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (picks.length < 2) return;
    const id = window.setInterval(() => setIndex((v) => (v + 1) % picks.length), 5000);
    return () => window.clearInterval(id);
  }, [picks.length]);
  useEffect(() => { setIndex(0); }, [items]);
  const active = picks[index];
  if (!active) return <div className="hero-loading"><div className="rayne-skeleton hero-sk"/><div className="hero-loading-copy"><span/><span/><span/></div></div>;
  return (
    <section className="rayne-hero">
      <AnimatePresence mode="wait">
        <motion.div key={active.id} className="hero-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.65 }} style={active.backdropUrl ? { backgroundImage: `url(${active.backdropUrl})` } : undefined}/>
      </AnimatePresence>
      <div className="hero-scrim"/>
      <div className="hero-content">
        <p className="hero-kicker"><span className="live-dot"/> FEATURED THIS WEEK</p>
        <AnimatePresence mode="wait">
          <motion.div key={active.id + "-copy"} initial={{ opacity: 0, y: 13 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}>
            <h1>{active.title}</h1>
            <div className="hero-meta"><span>{active.year ?? "NEW"}</span><i/>{active.type === "movie" ? "MOVIE" : "SERIES"}{active.voteAverage ? <><i/><span>★ {active.voteAverage.toFixed(1)}</span></> : null}</div>
            <p className="hero-overview">{active.overview || "Discover the story everyone is talking about."}</p>
            <div className="hero-actions"><button className="rayne-button primary" onClick={() => onOpen(active)}><Glyph name="play" size={17}/> Explore title</button><button className={`rayne-button glass ${savedIds.has(active.id) ? "chosen" : ""}`} onClick={() => onToggleSaved(active)}><Glyph name="bookmark" size={17}/>{savedIds.has(active.id) ? "In My List" : "Add to My List"}</button></div>
          </motion.div>
        </AnimatePresence>
        <div className="hero-pagination">{picks.map((item, i) => <button key={item.id} onClick={() => setIndex(i)} className={i === index ? "active" : ""} aria-label={`Show ${item.title}`}/>)}</div>
      </div>
      {posterUrl(active) ? <div className="hero-poster"><img src={posterUrl(active, "w500") ?? ""} alt=""/></div> : null}
    </section>
  );
}

function HomeView({ mode, items, loading, onOpen, savedIds, onToggleSaved, history }: {
  mode: Mode; items: MediaSummary[]; loading: boolean; onOpen: (media: MediaSummary) => void; savedIds: Set<string>; onToggleSaved: (media: MediaSummary) => void; history: HistoryItem[];
}) {
  const movies = items.filter((m) => m.type === "movie");
  const shows = items.filter((m) => m.type === "tv");
  const base = mode === "anime" || mode === "movies" ? items : [];
  if (mode === "manga" || mode === "novels") {
    return <ReadingLanding mode={mode}/>;
  }
  return (
    <div className="home-view">
      <Hero items={base.length ? base : items} onOpen={onOpen} savedIds={savedIds} onToggleSaved={onToggleSaved}/>
      {history.length ? <MediaRow title="Pick up where you left off" eyebrow="CONTINUE" items={history.slice(0, 12).map((h) => h.media)} onOpen={onOpen} savedIds={savedIds} onToggleSaved={onToggleSaved} history={history}/> : null}
      {loading ? <div className="shelf-loading"><div className="rayne-skeleton shelf-title-sk"/><div className="shelf-skeletons">{Array.from({length:6}).map((_,i)=><div className="rayne-skeleton" key={i}/>)}</div></div> : null}
      <MediaRow title={mode === "anime" ? "Trending anime" : "Trending this week"} eyebrow="DISCOVER" items={base} onOpen={onOpen} savedIds={savedIds} onToggleSaved={onToggleSaved}/>
      {mode === "movies" ? <MediaRow title="Films people are watching" eyebrow="MOVIES" items={movies} onOpen={onOpen} savedIds={savedIds} onToggleSaved={onToggleSaved}/> : <MediaRow title="More anime to explore" eyebrow="ANIME" items={shows} onOpen={onOpen} savedIds={savedIds} onToggleSaved={onToggleSaved}/>}
      <MediaRow title="More stories" eyebrow="KEEP EXPLORING" items={items.slice().reverse()} onOpen={onOpen} savedIds={savedIds} onToggleSaved={onToggleSaved}/>
    </div>
  );
}

function ReadingLanding({ mode }: { mode: "manga" | "novels" }) {
  const [reader, setReader] = useState<{ title: string; text?: string; pages?: string[] } | null>(null);
  const [error, setError] = useState("");
  const isManga = mode === "manga";
  const handleFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    const chosen = Array.from(list);
    try {
      if (isManga) {
        const images = chosen.filter((f) => f.type.startsWith("image/"));
        if (!images.length) throw new Error("Choose image files for a manga chapter.");
        const pages = images.map((f) => URL.createObjectURL(f));
        setReader({ title: images[0].name.replace(/\.[^.]+$/, ""), pages });
      } else {
        const file = chosen[0];
        const text = await file.text();
        setReader({ title: file.name.replace(/\.[^.]+$/, ""), text });
      }
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not open that file."); }
  };
  return <section className="reading-mode-page">
    <div className="reading-mode-hero"><p className="section-eyebrow">RAYNE READER</p><h1>{isManga ? "Manga" : "Light novels"}<br/><em>{isManga ? "one page at a time." : "at your own pace."}</em></h1><p>{isManga ? "A focused reader for chapters from your own files and sources you are authorised to access." : "A quiet reading space for text chapters and personal EPUB/TXT files."}</p></div>
    <div className="reader-import-card"><div><span className="reader-import-icon">{isManga ? "▤" : "Aa"}</span><div><h2>{isManga ? "Open a chapter" : "Open a book"}</h2><p>{isManga ? "Select a group of page images from your device." : "Choose a .txt or .html file stored on your device."}</p></div></div><label className="rayne-button primary">Choose files<input type="file" accept={isManga ? "image/*" : ".txt,.html,text/plain,text/html"} multiple={isManga} onChange={(e) => void handleFiles(e.target.files)} hidden/></label></div>
    {error ? <p className="inline-error">{error}</p> : null}
    {reader ? <div className="reader-session"><div className="reader-session-top"><div><p className="section-eyebrow">NOW READING</p><h2>{reader.title}</h2></div><button className="icon-button" onClick={() => { if (reader.pages) reader.pages.forEach(URL.revokeObjectURL); setReader(null); }}><Glyph name="close"/></button></div>{reader.pages ? <div className="manga-pages">{reader.pages.map((url,i)=><img src={url} alt={`Page ${i+1}`} key={url}/>)}</div> : <article className="novel-page">{reader.text?.split(/\n\s*\n/).map((p,i)=><p key={i}>{p}</p>)}</article>}</div> : null}
    <div className="reading-note"><Glyph name="cloud" size={18}/> Provider adapters for reading sources can be added through the documented RAYNE provider interface. The web reader currently opens local files without uploading them.</div>
  </section>;
}

function SearchView({ query, setQuery, results, loading, onOpen, savedIds, onToggleSaved }: {
  query: string; setQuery: (v: string) => void; results: MediaSummary[]; loading: boolean; onOpen: (m: MediaSummary) => void; savedIds: Set<string>; onToggleSaved: (m: MediaSummary) => void;
}) {
  return <section className="screen-view search-view"><div className="screen-title-block"><p className="section-eyebrow">FIND YOUR NEXT STORY</p><h1>Search</h1><p>Films, series and animation from the metadata catalogue.</p></div><div className="search-large"><Glyph name="search" size={22}/><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search titles, people, stories…"/><kbd>ESC</kbd></div>{loading ? <p className="quiet-status">Searching the catalogue…</p> : null}{query.trim().length >= 2 && !loading && !results.length ? <EmptyState icon="search" title="No results found" text="Try another title or a shorter search."/> : null}{results.length ? <div className="poster-grid">{results.map((m)=><PosterCard key={m.id} media={m} onOpen={onOpen} saved={savedIds.has(m.id)} onToggleSaved={onToggleSaved}/>)}</div> : !query.trim() ? <div className="search-empty"><span>⌕</span><p>Start typing to search the catalogue.</p></div> : null}</section>;
}

function DetailOverlay({ media, detail, loading, error, isSaved, onClose, onSave, onPlay }: {
  media: MediaSummary; detail: MediaDetails | null; loading: boolean; error: string; isSaved: boolean; onClose: () => void; onSave: () => void; onPlay: () => void;
}) {
  const [tab, setTab] = useState<"overview" | "episodes">("overview");
  const [season, setSeason] = useState(0);
  useEffect(() => { setTab("overview"); setSeason(0); }, [media.id]);
  return <motion.div className="detail-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
    <button className="detail-backdrop-hit" onClick={onClose} aria-label="Close details"/>
    <motion.section className="detail-sheet" initial={{ y: 34, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 25, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
      <button className="detail-close icon-button" onClick={onClose}><Glyph name="close"/></button>
      <div className="detail-art" style={media.backdropUrl ? { backgroundImage: `url(${media.backdropUrl})` } : undefined}/><div className="detail-art-scrim"/>
      <div className="detail-main">
        <div className="detail-lead"><p className="section-eyebrow">{media.type === "movie" ? "FEATURE FILM" : "SERIES"} · {media.year ?? "YEAR UNKNOWN"}</p><h1>{detail?.title ?? media.title}</h1>{detail?.tagline ? <p className="detail-tagline">{detail.tagline}</p> : null}<div className="detail-meta"><span>★ {media.voteAverage?.toFixed(1) ?? "—"}</span><i/>{detail?.runtime ? `${detail.runtime} min` : null}<i/>{media.genres?.slice(0,3).join(" · ") || "Drama · Adventure"}</div><div className="detail-actions"><button className="rayne-button primary" onClick={onPlay}><Glyph name="play" size={17}/> Play</button><button className={`rayne-button glass ${isSaved ? "chosen" : ""}`} onClick={onSave}><Glyph name="bookmark" size={17}/>{isSaved ? "In My List" : "Add to My List"}</button>{detail?.trailer ? <a className="rayne-button glass" href={detail.trailer.url} target="_blank" rel="noreferrer"><Glyph name="playSmall"/> Trailer</a> : null}</div></div>
        <div className="detail-tabs"><button className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}>Overview</button>{media.type === "tv" ? <button className={tab === "episodes" ? "active" : ""} onClick={() => setTab("episodes")}>Episodes & seasons</button> : null}</div>
        {loading ? <div className="detail-loading"><div className="rayne-skeleton"/><div className="rayne-skeleton"/></div> : error ? <p className="inline-error">{error}</p> : tab === "overview" ? <div className="detail-overview"><div className="detail-copy"><h2>Synopsis</h2><p>{detail?.overview || media.overview || "No synopsis is available yet."}</p>{detail?.cast?.length ? <><h2>{media.providerId === "anilist" ? "Characters" : "Cast"}</h2><div className="cast-row">{detail.cast.slice(0,10).map((person)=><div className="cast-person" key={person.id}>{person.profileUrl ? <img src={person.profileUrl} alt=""/> : <span/>}<strong>{person.name}</strong><small>{person.character}</small></div>)}</div></> : null}</div><aside className="detail-facts"><span>STATUS<strong>{detail?.status ?? "—"}</strong></span><span>RELEASE<strong>{media.releaseDate ?? "—"}</strong></span><span>RATING<strong>{media.voteAverage?.toFixed(1) ?? "—"} / 10</strong></span><span>PROVIDER<strong>{media.providerId === "anilist" ? "AniList" : "TMDB"}</strong></span><span>IDENTIFIER<strong className="detail-id">{media.id}</strong></span></aside></div> : <div className="season-list">{detail?.seasons?.filter(s => s.seasonNumber >= 0).map((s,i)=><div className={`season-row ${season === i ? "selected" : ""}`} key={s.id}><button className="season-button" onClick={() => setSeason(i)}><span className="season-number">{String(s.seasonNumber).padStart(2,"0")}</span><span className="season-copy"><strong>{s.name}</strong><small>{s.episodeCount} episodes · {s.airDate ?? "Release date unknown"}</small></span><span className="season-chevron">{season === i ? "−" : "+"}</span></button>{season === i ? <div className="season-description">{s.overview || "Episode metadata is available from the connected catalogue. Playback links must come from an authorised provider you configure."}</div> : null}</div>)}</div>}
      </div>
    </motion.section>
  </motion.div>;
}

function PlayerOverlay({ media, stream, streams, onClose, onChoose, onOpenSources, onProgress }: {
  media: MediaSummary; stream: Stream | null; streams: Stream[]; onClose: () => void; onChoose: (s: Stream) => void; onOpenSources: () => void; onProgress: (position: number, duration: number) => void;
}) {
  return <motion.div className="player-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <header className="player-top"><button className="icon-button" onClick={onClose}><Glyph name="back"/></button><div><strong>{media.title}</strong><small>{media.type === "movie" ? "Movie" : "Series"} · RAYNE PLAYER</small></div><span className="player-live">LOCAL / AUTHORISED SOURCES</span></header>
    <div className="player-stage">{stream ? <RayneVideoPlayer key={stream.id} title={media.title} src={stream.url} mimeType={stream.mimeType} poster={media.backdropUrl ?? undefined} onProgress={onProgress}/> : <div className="player-no-source"><span className="player-play-orb"><Glyph name="play" size={24}/></span><h2>No playback source selected</h2><p>RAYNE keeps metadata providers separate from playback. Add an HLS or MP4 URL that you own or are authorised to access.</p><button className="rayne-button primary" onClick={onOpenSources}>Manage personal sources</button></div>}</div>
    <div className="player-footer"><div><p className="section-eyebrow">AVAILABLE LINKS</p><strong>{streams.length ? `${streams.length} configured source${streams.length === 1 ? "" : "s"}` : "No sources configured"}</strong></div><div className="player-source-list">{streams.map(s=><button key={s.id} className={stream?.id === s.id ? "active" : ""} onClick={() => onChoose(s)}>{s.label}</button>)}</div></div>
  </motion.div>;
}

function SourcesView({ streams, onAdd, onRemove, metadataConnected }: {
  streams: Stream[]; onAdd: (s: Stream) => void; onRemove: (id: string) => void; metadataConnected: boolean;
}) {
  const [mediaId, setMediaId] = useState("");
  const [label, setLabel] = useState("Personal stream");
  const [url, setUrl] = useState("");
  const [format, setFormat] = useState<"hls" | "mp4">("hls");
  const [message, setMessage] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    try {
      const parsed = new URL(url.trim());
      if (parsed.protocol !== "https:" && parsed.hostname !== "localhost") throw new Error("Use an HTTPS URL for a remote source.");
      if (!mediaId.trim()) throw new Error("Enter the provider media ID, such as anilist:tv:12345 or tmdb:movie:550.");
      onAdd({ id: crypto.randomUUID(), mediaId: mediaId.trim(), label: label.trim() || "Personal stream", url: parsed.toString(), mimeType: format === "hls" ? "application/vnd.apple.mpegurl" : "video/mp4" });
      setUrl(""); setMessage("Source saved on this device.");
    } catch (err) { setMessage(err instanceof Error ? err.message : "Invalid source."); }
  };
  return <section className="screen-view sources-view"><div className="screen-title-block"><p className="section-eyebrow">SOURCE MANAGEMENT</p><h1>Providers</h1><p>Keep discovery, tracking and playback as separate integrations.</p></div>
    <div className="provider-grid"><article className="provider-card"><div className="provider-card-top"><span className="provider-logo tmdb-mark">T</span><span className={`provider-state ${metadataConnected ? "online" : "offline"}`}>{metadataConnected ? "CONNECTED" : "NOT CONFIGURED"}</span></div><h2>TMDB</h2><p>Metadata, discovery, artwork, cast, seasons and trailers.</p><small>SERVER-SIDE API · DEFAULT CATALOGUE</small></article><article className="provider-card"><div className="provider-card-top"><span className="provider-logo tracker-mark">A</span><span className="provider-state online">CATALOGUE ONLINE</span></div><h2>AniList / MAL</h2><p>AniList supplies the Anime catalogue. Account sign-in and list progress sync are separate integrations still to be connected.</p><small>ANIME METADATA ONLINE · TRACKER AUTH PENDING</small></article><article className="provider-card"><div className="provider-card-top"><span className="provider-logo server-mark">⌘</span><span className="provider-state online">AVAILABLE</span></div><h2>Personal media</h2><p>Configure direct HLS or MP4 endpoints that you own or are authorised to access.</p><small>USER-CONFIGURED · DEVICE LOCAL</small></article></div>
    <div className="source-form-card"><div className="source-form-heading"><div><p className="section-eyebrow">PERSONAL PLAYBACK</p><h2>Add a media link</h2><p>Links stay in this browser. Use direct endpoints that you own or are authorised to access; RAYNE does not scrape streaming sites.</p></div><span className="source-form-mark"><Glyph name="plus" size={22}/></span></div><form onSubmit={submit} className="source-form"><label>Media ID<input value={mediaId} onChange={e=>setMediaId(e.target.value)} placeholder="tmdb:movie:550 · anilist:tv:12345 · 550" required/></label><label>Source label<input value={label} onChange={e=>setLabel(e.target.value)} placeholder="My media server"/></label><label className="source-url-label">HLS / MP4 URL<input type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://your-server.example/video.m3u8" required/></label><label>Format<select value={format} onChange={e=>setFormat(e.target.value as "hls"|"mp4")}><option value="hls">HLS (.m3u8)</option><option value="mp4">MP4</option></select></label><button className="rayne-button primary" type="submit">Save source</button></form>{message ? <p className="form-message">{message}</p> : null}</div>
    <div className="installed-sources"><div className="shelf-heading"><div><p className="section-eyebrow">THIS DEVICE</p><h2>Saved sources</h2></div><span className="shelf-count">{String(streams.length).padStart(2,"0")}</span></div>{streams.length ? streams.map(s=><div className="installed-source" key={s.id}><span className="source-file-icon">{s.mimeType.includes("mpegurl") ? "HLS" : "MP4"}</span><div><strong>{s.label}</strong><small>{s.mediaId} · {new URL(s.url).hostname}</small></div><button className="icon-button remove-source" onClick={()=>onRemove(s.id)} aria-label="Remove source"><Glyph name="close" size={16}/></button></div>) : <div className="source-empty">No personal playback links have been added yet.</div>}</div>
    <div className="provider-security-note"><Glyph name="layers" size={18}/><p><strong>Extension compatibility</strong><br/>The web build uses a typed provider contract rather than executing arbitrary downloaded JavaScript inside the browser. Third-party catalogue and playback adapters must be reviewed and authorised before they are added.</p></div>
  </section>;
}

function LibraryView({ saved, history, onOpen, onRemove, savedIds, onToggleSaved }: {
  saved: MediaSummary[]; history: HistoryItem[]; onOpen: (m: MediaSummary)=>void; onRemove: (id:string)=>void; savedIds:Set<string>; onToggleSaved:(m:MediaSummary)=>void;
}) {
  const [tab, setTab] = useState<"watchlist"|"continue">("watchlist");
  const list = tab === "watchlist" ? saved : history.map(h=>h.media);
  return <section className="screen-view"><div className="screen-title-block"><p className="section-eyebrow">YOUR PERSONAL SPACE</p><h1>My List</h1><p>Your saved titles and unfinished stories, kept on this device.</p></div><div className="list-tabs"><button className={tab === "watchlist" ? "active" : ""} onClick={()=>setTab("watchlist")}>Watchlist <span>{saved.length}</span></button><button className={tab === "continue" ? "active" : ""} onClick={()=>setTab("continue")}>Continue watching <span>{history.length}</span></button></div>{list.length ? <div className="poster-grid">{list.map(m=><div key={m.id} className="library-poster-wrap"><PosterCard media={m} onOpen={onOpen} saved={savedIds.has(m.id)} onToggleSaved={onToggleSaved}/>{tab === "watchlist" ? <button className="library-remove" onClick={()=>onRemove(m.id)}>Remove</button> : null}</div>)}</div> : <EmptyState icon="bookmark" title={tab === "watchlist" ? "Your list is waiting" : "Nothing to resume"} text={tab === "watchlist" ? "Save films and series and they will appear here." : "Start a title with an authorised source and your progress will appear here."}/>}</section>;
}

function HistoryView({ history, onOpen, onClear }: { history: HistoryItem[]; onOpen: (m:MediaSummary)=>void; onClear:()=>void }) {
  return <section className="screen-view"><div className="screen-title-block title-with-action"><div><p className="section-eyebrow">RECENT ACTIVITY</p><h1>History</h1><p>Pick up where you left off.</p></div>{history.length ? <button className="text-button" onClick={onClear}>Clear history</button> : null}</div>{history.length ? <div className="history-list">{history.map((h)=><button className="history-item" key={h.media.id} onClick={()=>onOpen(h.media)}><span className="history-art">{posterUrl(h.media) ? <img src={posterUrl(h.media) ?? ""} alt=""/> : null}</span><span className="history-info"><strong>{h.media.title}</strong><small>{titleYear(h.media)}</small><span className="history-progress"><i style={{width:`${h.duration > 0 ? Math.max(0,Math.min(100,h.position/h.duration*100)) : 0}%`}}/></span><small>{formatTime(h.position)} {h.duration ? `/ ${formatTime(h.duration)}` : "played"}</small></span><Glyph name="play" size={18}/></button>)}</div> : <EmptyState icon="history" title="No viewing history yet" text="Your playback progress will appear here when you use a personal media source."/>}</section>;
}

function ScheduleView({ items, onOpen }: { items: MediaSummary[]; onOpen: (m:MediaSummary)=>void }) {
  const upcoming = items.filter(m=>m.releaseDate && new Date(m.releaseDate).getTime() > Date.now()).sort((a,b)=>(a.releaseDate ?? "").localeCompare(b.releaseDate ?? ""));
  return <section className="screen-view"><div className="screen-title-block"><p className="section-eyebrow">RELEASE CALENDAR</p><h1>Schedule</h1><p>Upcoming dates from the connected metadata catalogue.</p></div>{upcoming.length ? <div className="schedule-list">{upcoming.map(m=><button className="schedule-item" key={m.id} onClick={()=>onOpen(m)}><span className="schedule-date"><b>{new Date(m.releaseDate ?? "").getDate()}</b><small>{new Date(m.releaseDate ?? "").toLocaleString(undefined,{month:"short"}).toUpperCase()}</small></span><span className="schedule-poster">{posterUrl(m) ? <img src={posterUrl(m) ?? ""} alt=""/> : null}</span><span className="schedule-copy"><strong>{m.title}</strong><small>{m.type === "movie" ? "Film" : "Series"} · {m.year ?? "Coming soon"}</small></span><Glyph name="playSmall"/></button>)}</div> : <EmptyState icon="calendar" title="No upcoming dates in this feed" text="The schedule fills when the metadata catalogue returns future release dates."/>}</section>;
}

function SettingsView({ reducedMotion, setReducedMotion, onClearData }: { reducedMotion:boolean; setReducedMotion:(v:boolean)=>void; onClearData:()=>void }) {
  return <section className="screen-view"><div className="screen-title-block"><p className="section-eyebrow">PERSONALISE RAYNE</p><h1>Settings</h1><p>Control the experience and local data on this device.</p></div><div className="settings-group"><p className="section-eyebrow">APPEARANCE</p><div className="setting-row"><div><strong>Reduced motion</strong><small>Use shorter, simpler transitions throughout the interface.</small></div><button className={`toggle ${reducedMotion ? "on" : ""}`} onClick={()=>setReducedMotion(!reducedMotion)} aria-pressed={reducedMotion}><i/></button></div><div className="setting-row"><div><strong>Theme</strong><small>RAYNE's dark theme follows the Zangetsu palette.</small></div><span className="setting-value">DARK / CORAL</span></div></div><div className="settings-group"><p className="section-eyebrow">DATA & PRIVACY</p><div className="setting-row"><div><strong>Local library data</strong><small>Saved titles, history and configured personal media links are stored in this browser.</small></div><span className="setting-value">ON DEVICE</span></div><div className="setting-row"><div><strong>Clear local data</strong><small>Remove saved titles, progress and personal stream links from this browser.</small></div><button className="rayne-button danger" onClick={onClearData}>Clear data</button></div></div><div className="settings-group about-group"><p className="section-eyebrow">ABOUT</p><h2>RAYNE</h2><p>A web-first reimplementation inspired by Zangetsu's application structure and visual language.</p><a href="/credits">Credits & attribution <Glyph name="external" size={14}/></a></div></section>;
}

export function RayneApp({ initialItems, metadataConnected }: { initialItems: MediaSummary[]; metadataConnected: boolean }) {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<Mode>("anime");
  const [items, setItems] = useState<MediaSummary[]>(initialItems);
  const [feedMode, setFeedMode] = useState<Mode>("anime");
  const [feedLoading, setFeedLoading] = useState(initialItems.length === 0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MediaSummary[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [saved, setSaved] = useState<MediaSummary[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [streams, setStreams] = useState<Stream[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [expandedRail, setExpandedRail] = useState(false);
  const [selected, setSelected] = useState<MediaSummary | null>(null);
  const [detail, setDetail] = useState<MediaDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [playerMedia, setPlayerMedia] = useState<MediaSummary | null>(null);
  const [activeStream, setActiveStream] = useState<Stream | null>(null);
  const [mobileMore, setMobileMore] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const savedIds = useMemo(() => new Set(saved.map(m=>m.id)), [saved]);

  useEffect(() => {
    setSaved(readStorage<MediaSummary[]>(STORAGE.saved, []));
    setHistory(readStorage<HistoryItem[]>(STORAGE.history, []));
    setStreams(readStorage<Stream[]>(STORAGE.streams, []));
    const settings = readStorage<{reducedMotion?:boolean}>(STORAGE.settings, {});
    setReducedMotion(Boolean(settings.reducedMotion));
    setHydrated(true);
  }, []);
  // Do not persist the initial empty React state before the localStorage read
  // above has completed; that would erase a returning user's saved library.
  useEffect(() => { if (hydrated) writeStorage(STORAGE.saved, saved); }, [hydrated, saved]);
  useEffect(() => { if (hydrated) writeStorage(STORAGE.history, history); }, [hydrated, history]);
  useEffect(() => { if (hydrated) writeStorage(STORAGE.streams, streams); }, [hydrated, streams]);
  useEffect(() => { if (hydrated) writeStorage(STORAGE.settings, {reducedMotion}); }, [hydrated, reducedMotion]);
  useEffect(() => { document.documentElement.dataset.motion = reducedMotion ? "reduced" : "full"; }, [reducedMotion]);

  useEffect(() => {
    if (mode === "manga" || mode === "novels") { setFeedLoading(false); return; }
    if (feedMode === mode && items.length) { setFeedLoading(false); return; }
    if (mode === "movies" && !metadataConnected) { setItems([]); setFeedMode(mode); setFeedLoading(false); return; }

    const controller = new AbortController();
    const endpoint = mode === "anime" ? "/api/anime/trending?page=1" : "/api/discover/trending?window=week&page=1";
    setFeedLoading(true);
    fetch(endpoint, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Catalogue request failed")))
      .then((data) => { setItems(Array.isArray(data.items) ? data.items : []); setFeedMode(mode); })
      .catch(() => { if (!controller.signal.aborted) setItems([]); })
      .finally(() => { if (!controller.signal.aborted) setFeedLoading(false); });
    return () => controller.abort();
  }, [mode, feedMode, items.length, metadataConnected]);

  useEffect(() => {
    const clean = query.trim();
    if (screen !== "search" || clean.length < 2) { setResults([]); setSearchLoading(false); return; }
    const controller = new AbortController();
    const id = window.setTimeout(() => {
      setSearchLoading(true);
      const endpoint = mode === "anime" ? `/api/anime/search?q=${encodeURIComponent(clean)}` : `/api/search?q=${encodeURIComponent(clean)}`;
      fetch(endpoint, { signal: controller.signal }).then(r=>r.ok ? r.json() : Promise.reject(new Error("Search failed"))).then(data=>setResults(Array.isArray(data.items) ? data.items : [])).catch(()=>setResults([])).finally(()=>setSearchLoading(false));
    }, 260);
    return () => { window.clearTimeout(id); controller.abort(); };
  }, [query, screen, mode]);

  const toggleSaved = useCallback((media: MediaSummary) => {
    setSaved(current => current.some(m=>m.id===media.id) ? current.filter(m=>m.id!==media.id) : [media, ...current]);
  }, []);

  const openDetail = useCallback(async (media: MediaSummary) => {
    setSelected(media); setDetail(null); setDetailError(""); setDetailLoading(true);
    try {
      const type = media.type;
      const id = media.providerMediaId || media.id.split(":").at(-1);
      const endpoint = media.providerId === "anilist"
        ? `/api/anime/${encodeURIComponent(id ?? "")}`
        : `/api/media/${type}/${encodeURIComponent(id ?? "")}`;
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error("Could not load title details.");
      setDetail(await response.json() as MediaDetails);
    } catch (error) { setDetailError(error instanceof Error ? error.message : "Could not load title details."); }
    finally { setDetailLoading(false); }
  }, []);

  const streamsFor = useCallback((media: MediaSummary) => streams.filter(s => s.mediaId === media.id || s.mediaId === media.providerMediaId || s.mediaId === media.id.split(":").at(-1)), [streams]);
  const openPlayer = useCallback((media: MediaSummary) => {
    const available = streamsFor(media);
    setPlayerMedia(media); setActiveStream(available[0] ?? null); setSelected(null);
  }, [streamsFor]);
  const addStream = useCallback((stream: Stream) => setStreams(current=>[stream,...current]), []);
  const removeStream = useCallback((id: string) => setStreams(current=>current.filter(s=>s.id!==id)), []);
  const clearData = useCallback(() => {
    if (!window.confirm("Clear all RAYNE data stored in this browser?")) return;
    setSaved([]); setHistory([]); setStreams([]);
  }, []);

  const savedWithMedia = saved;
  const go = (s: Screen) => { setScreen(s); setMobileMore(false); if (s !== "search") setQuery(""); };
  const currentTitle = navItems.find(n=>n.id===screen)?.label ?? "Home";
  const renderScreen = () => {
    switch (screen) {
      case "home": return <HomeView mode={mode} items={items} loading={feedLoading} onOpen={openDetail} savedIds={savedIds} onToggleSaved={toggleSaved} history={history}/>;
      case "search": return <SearchView query={query} setQuery={setQuery} results={results} loading={searchLoading} onOpen={openDetail} savedIds={savedIds} onToggleSaved={toggleSaved}/>;
      case "library": return <LibraryView saved={savedWithMedia} history={history} onOpen={openDetail} onRemove={id=>setSaved(s=>s.filter(m=>m.id!==id))} savedIds={savedIds} onToggleSaved={toggleSaved}/>;
      case "history": return <HistoryView history={history} onOpen={openDetail} onClear={()=>setHistory([])}/>;
      case "sources": return <SourcesView streams={streams} onAdd={addStream} onRemove={removeStream} metadataConnected={metadataConnected}/>;
      case "schedule": return <ScheduleView items={items} onOpen={openDetail}/>;
      case "settings": return <SettingsView reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} onClearData={clearData}/>;
    }
  };

  return <div className="rayne-app-shell">
    <aside className={`rayne-sidebar ${expandedRail ? "expanded" : ""}`} onMouseEnter={()=>setExpandedRail(true)} onMouseLeave={()=>setExpandedRail(false)}>
      <button className="sidebar-brand" onClick={()=>go("home")}><span className="rayne-mark">R</span><span className="sidebar-brand-name">RAYNE</span></button>
      <div className="sidebar-nav">{navItems.map(n=><button key={n.id} className={`sidebar-link ${screen===n.id ? "active" : ""}`} onClick={()=>go(n.id)}><Glyph name={n.icon}/><span>{n.label}</span></button>)}</div>
      <div className="sidebar-bottom"><span className={`connection-indicator ${metadataConnected ? "connected" : ""}`}/><span className="sidebar-status">{metadataConnected ? "Catalogue online" : "Offline mode"}</span></div>
    </aside>
    <div className="rayne-main">
      <header className="rayne-topbar">
        <div className="topbar-mobile-brand"><span className="rayne-mark">R</span><b>RAYNE</b></div>
        <div className="topbar-context"><span className="topbar-current">{currentTitle}</span><span className="topbar-divider"/><span className="topbar-mode">{modes.find(m=>m.id===mode)?.short}</span></div>
        <div className="topbar-actions"><button className="top-search" onClick={()=>go("search")}><Glyph name="search" size={17}/><span>Search RAYNE</span><kbd>/</kbd></button><button className="profile-button" onClick={()=>go("settings")} aria-label="Open settings">R</button></div>
      </header>
      <main className="rayne-content">
        <div className="mode-switcher" role="tablist" aria-label="Content mode">{modes.map(m=><button role="tab" aria-selected={mode===m.id} key={m.id} className={mode===m.id?"active":""} onClick={()=>{setMode(m.id);go("home");}}>{m.label}</button>)}</div>
        <AnimatePresence mode="wait" initial={false}><motion.div key={screen+mode} className="screen-transition" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-5}} transition={{duration:reducedMotion?0.01:0.2,ease:"easeOut"}}>{renderScreen()}</motion.div></AnimatePresence>
        <footer className="rayne-footer"><span>RAYNE <i>•</i> YOUR MEDIA, YOUR SPACE</span><a href="/credits">CREDITS & ATTRIBUTION</a></footer>
      </main>
    </div>
    <nav className="rayne-mobile-dock" aria-label="Main navigation">{navItems.slice(0,4).map(n=><button key={n.id} className={screen===n.id?"active":""} onClick={()=>go(n.id)}><Glyph name={n.icon} size={20}/><span>{n.label}</span></button>)}<button className={mobileMore?"active":""} onClick={()=>setMobileMore(v=>!v)}><Glyph name="more" size={20}/><span>More</span></button></nav>
    <AnimatePresence>{mobileMore ? <><motion.button className="more-scrim" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setMobileMore(false)} aria-label="Close menu"/><motion.div className="mobile-more-menu" initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} exit={{y:14,opacity:0}}>{navItems.slice(4).map(n=><button key={n.id} onClick={()=>go(n.id)}><Glyph name={n.icon}/>{n.label}</button>)}</motion.div></> : null}</AnimatePresence>
    <AnimatePresence>{selected ? <DetailOverlay key={selected.id} media={selected} detail={detail} loading={detailLoading} error={detailError} isSaved={savedIds.has(selected.id)} onClose={()=>setSelected(null)} onSave={()=>toggleSaved(selected)} onPlay={()=>openPlayer(selected)}/> : null}</AnimatePresence>
    <AnimatePresence>{playerMedia ? <PlayerOverlay media={playerMedia} stream={activeStream} streams={streamsFor(playerMedia)} onClose={()=>setPlayerMedia(null)} onChoose={setActiveStream} onOpenSources={()=>{setPlayerMedia(null);go("sources");}} onProgress={(position,duration)=>{setHistory(current=>{const next=[{media:playerMedia,position,duration,updatedAt:Date.now()},...current.filter(h=>h.media.id!==playerMedia.id)];return next.slice(0,60);});}}/> : null}</AnimatePresence>
  </div>;
}
