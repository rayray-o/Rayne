export default function Loading() {
  return (
    <main className="min-h-screen bg-rayne-bg px-5 py-8 sm:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="rayne-skeleton h-10 w-36 rounded-full" />
        <div className="rayne-skeleton mt-12 min-h-[520px] rounded-hero sm:min-h-[620px]" />
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index}>
              <div className="rayne-skeleton h-3 w-24 rounded" />
              <div className="rayne-skeleton mt-4 h-6 w-40 rounded" />
              <div className="rayne-skeleton mt-3 h-4 w-full rounded" />
              <div className="rayne-skeleton mt-2 h-4 w-4/5 rounded" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
