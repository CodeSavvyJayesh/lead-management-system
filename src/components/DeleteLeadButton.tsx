"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonDanger, buttonDangerSolid, buttonSecondary } from "./ui";

/** Two-step delete: first click arms it, second click deletes. Disarms after a few seconds. */
export function DeleteLeadButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [armed, setArmed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(t);
  }, [armed]);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 404) {
        setError("Couldn't delete this lead. Try again.");
        setDeleting(false);
        return;
      }
      router.push("/leads");
      router.refresh();
    } catch {
      setError("Network error — the lead wasn't deleted.");
      setDeleting(false);
    }
  }

  if (!armed) {
    return (
      <button type="button" className={buttonDanger} onClick={() => setArmed(true)}>
        Delete
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-red-700">{error}</span>}
      <button type="button" className={buttonSecondary} onClick={() => setArmed(false)} disabled={deleting}>
        Keep
      </button>
      <button
        type="button"
        className={buttonDangerSolid}
        onClick={handleDelete}
        disabled={deleting}
        aria-label={`Confirm delete ${name}`}
      >
        {deleting ? "Deleting…" : "Confirm delete"}
      </button>
    </div>
  );
}
