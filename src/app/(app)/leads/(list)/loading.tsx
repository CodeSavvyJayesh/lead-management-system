export default function LeadsLoading() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading leads">
      <div className="h-7 w-32 animate-pulse rounded bg-stone-200" />
      <div className="h-9 w-80 animate-pulse rounded bg-stone-200" />
      <div className="rounded-lg border border-stone-200 bg-white">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex gap-6 border-b border-stone-100 px-4 py-4 last:border-0">
            <div className="h-4 w-40 animate-pulse rounded bg-stone-100" />
            <div className="h-4 w-56 animate-pulse rounded bg-stone-100" />
            <div className="ml-auto h-4 w-20 animate-pulse rounded bg-stone-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
