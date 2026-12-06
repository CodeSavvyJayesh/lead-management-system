"use client";

import { useEffect } from "react";
import { buttonSecondary } from "@/components/ui";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-lg font-semibold">Couldn&apos;t load this page</h1>
      <p className="mt-2 text-sm text-stone-600">
        The database didn&apos;t respond as expected. Check your connection and try again.
      </p>
      <button type="button" onClick={reset} className={`${buttonSecondary} mt-6`}>
        Try again
      </button>
    </div>
  );
}
