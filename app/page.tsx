import { RayneLogo } from "@/components/brand/rayne-logo";
import { hasTmdbCredentials, tmdbProvider } from "@/lib/providers/tmdb";
import type { MediaSummary } from "@/types/media";

export const dynamic = "force-dynamic";

async function loadFeatured(): Promise<MediaSummary | null> {
  if (!hasTmdbCredentials()) return null;

  try {
    const page = await tmdbProvider.getTrending({ window: "week", limit: 1 });
    return page.items[0] ?? null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const featured = await loadFeatured();
  const connected = hasTmdbCredentials();

  return (
    <main className="min-h-screen overflow-hidden bg-rayne-bg px-5 pb-16 pt-6 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <header className="flex items-center justify-between gap-6">
          <RayneLogo size={40} />
          <div className="hidden items-center gap-8 text-[11px] font-semibold tracking-[0.2em] text-rayne-tertiary sm:flex">
            <span>DISCOVER</span>
            <span>YOUR LIBRARY</span>
            <span>SEARCH</span>
          </div>
          <div className="glass-static flex items-center gap-2 rounded-full px-3 py-2 text-[11px] tracking-[0.08em] text-rayne-secondary">
            <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-400" : "bg-rayne-tertiary"}`} />
            {connected ? "METADATA CONNECTED" : "SETUP READY"}
          </div>
        </header>

        {featured ? (
          <section
            className="hero-panel mt-10 flex min-h-[520px] items-end bg-cover bg-center px-7 py-10 sm:mt-14 sm:min-h-[620px] sm:px-12 sm:py-14"
            style={featured.backdropUrl ? { backgroundImage: `url("${featured.backdropUrl}")` } : undefined}
          >
            <div className="relative z-10 max-w-2xl animate-fade-up">
              <p className="mb-4 text-[11px] font-bold tracking-[0.24em] text-white/75">
                THIS WEEK ON RAYNE
              </p>
              <h1 className="max-w-xl text-4xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-6xl">
                {featured.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold tracking-[0.12em] text-white/75">
                {featured.year ? <span>{featured.year}</span> : null}
                <span>{featured.type === "movie" ? "MOVIE" : "SERIES"}</span>
                {featured.voteAverage ? <span>★ {featured.voteAverage.toFixed(1)}</span> : null}
              </div>
              {featured.overview ? (
                <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
                  {featured.overview}
                </p>
              ) : null}
            </div>
          </section>
        ) : (
          <section className="relative mt-10 min-h-[520px] overflow-hidden rounded-hero border border-white/[0.06] bg-[radial-gradient(ellipse_at_76%_22%,rgba(255,77,87,0.14),transparent_38%),linear-gradient(135deg,#17171e_0%,#101015_55%,#0b0b0f_100%)] px-7 py-10 sm:mt-14 sm:min-h-[620px] sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -right-28 top-12 h-96 w-96 rounded-full border border-white/[0.04]" />
            <div className="pointer-events-none absolute -right-12 top-28 h-64 w-64 rounded-full border border-white/[0.05]" />
            <div className="relative z-10 flex min-h-[440px] max-w-2xl flex-col justify-end sm:min-h-[500px]">
              <p className="mb-5 text-[11px] font-bold tracking-[0.26em] text-rayne-accent">
                A NEW WAY TO DISCOVER
              </p>
              <h1 className="max-w-xl text-5xl font-bold leading-[0.98] tracking-[-0.055em] sm:text-7xl">
                Your next story starts here.
              </h1>
              <p className="mt-6 max-w-lg text-sm leading-7 text-rayne-secondary sm:text-base">
                RAYNE is taking shape: a calm, cinematic space for films and series, with a personal library and metadata from sources you choose.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold tracking-[0.12em] text-rayne-secondary">
                  {connected ? "TMDB CONNECTED" : "TMDB READY TO CONNECT"}
                </span>
                <span className="text-xs text-rayne-tertiary">No streaming sources are bundled.</span>
              </div>
            </div>
          </section>
        )}

        <section className="mt-12 grid gap-4 border-t border-white/[0.07] pt-8 sm:grid-cols-3 sm:gap-8">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] text-rayne-tertiary">01 / DISCOVERY</p>
            <h2 className="mt-3 text-lg font-semibold">A considered home</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-rayne-secondary">
              Featured artwork, horizontal collections, and browsing designed around the media itself.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] text-rayne-tertiary">02 / PERSONAL</p>
            <h2 className="mt-3 text-lg font-semibold">Your library, your way</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-rayne-secondary">
              A provider-neutral foundation for watchlists, history, and tracking integrations.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] text-rayne-tertiary">03 / OPEN</p>
            <h2 className="mt-3 text-lg font-semibold">Legal providers only</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-rayne-secondary">
              Metadata and authorized media endpoints remain separate, replaceable integrations.
            </p>
          </div>
        </section>

        <footer className="mt-16 flex flex-col gap-4 border-t border-white/[0.07] pt-6 text-xs text-rayne-tertiary sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} RAYNE</span>
          <div className="flex items-center gap-5">
            {connected ? <span>Metadata by TMDB</span> : null}
            <a href="/credits" className="transition-colors hover:text-white">Credits & attribution</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
