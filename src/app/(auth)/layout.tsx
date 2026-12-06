export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <p className="mb-6 text-sm font-semibold tracking-tight text-stone-900">
        <span className="mr-1.5 inline-block size-2 rounded-sm bg-accent align-middle" aria-hidden />
        Leads
      </p>
      <div className="w-full max-w-sm rounded-lg border border-stone-200 bg-white p-6 shadow-sm">{children}</div>
    </main>
  );
}
