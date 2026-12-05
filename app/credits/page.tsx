import Image from "next/image";

const tmdbLogo =
  "https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg";

export const metadata = {
  title: "Credits & attribution",
  description: "Third-party data providers and required attribution for RAYNE.",
};

export default function CreditsPage() {
  return (
    <main className="min-h-screen bg-rayne-bg px-5 py-12 sm:px-10">
      <div className="mx-auto max-w-3xl">
        <a href="/" className="text-xs font-semibold tracking-[0.16em] text-rayne-secondary transition-colors hover:text-white">
          ← BACK TO RAYNE
        </a>
        <h1 className="mt-10 text-3xl font-bold tracking-tight">Credits & attribution</h1>
        <section className="mt-8 rounded-2xl border border-white/[0.08] bg-rayne-surface p-6 sm:p-8">
          <Image
            src={tmdbLogo}
            alt="The Movie Database (TMDB)"
            width={110}
            height={80}
            unoptimized
            className="h-auto w-[110px]"
          />
          <p className="mt-6 text-base font-semibold">The Movie Database (TMDB)</p>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-rayne-secondary">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex text-sm text-rayne-accent transition-opacity hover:opacity-80"
          >
            themoviedb.org
          </a>
        </section>
      </div>
    </main>
  );
}
