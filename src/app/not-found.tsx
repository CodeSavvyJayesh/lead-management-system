import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="font-mono text-sm text-stone-500">404</p>
      <h1 className="mt-2 text-lg font-semibold">Nothing here</h1>
      <p className="mt-2 text-sm text-stone-600">The page or lead you&apos;re looking for doesn&apos;t exist, or was deleted.</p>
      <Link href="/leads" className="mt-6 inline-block text-sm font-medium text-accent hover:underline">
        Go to leads
      </Link>
    </div>
  );
}
