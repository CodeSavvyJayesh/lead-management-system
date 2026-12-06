"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LEAD_STATUSES, STATUS_LABEL, type LeadStatus, type SortOrder } from "@/lib/constants";
import { leadsHref } from "@/lib/leads-url";
import { cx, inputBase } from "./ui";

type Props = {
  q: string;
  status: LeadStatus | null;
  sort: SortOrder;
};

const SEARCH_DEBOUNCE_MS = 350;

/**
 * CSR: owns the search box and dropdowns in the browser and writes them to the URL.
 * Changing the URL re-renders the server component, which runs the actual query.
 */
export function LeadFilters({ q, status, sort }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(q);
  const lastPushedQ = useRef(q);

  // Keep the box in sync when the URL changes from elsewhere (back button, "Clear").
  useEffect(() => {
    setSearch(q);
    lastPushedQ.current = q;
  }, [q]);

  function navigate(next: { q?: string; status?: LeadStatus | null; sort?: SortOrder }) {
    const href = leadsHref({
      q: next.q ?? search.trim(),
      status: next.status === undefined ? status : next.status,
      sort: next.sort ?? sort,
      page: 1, // any filter change starts from the first page
    });
    startTransition(() => router.replace(href, { scroll: false }));
  }

  // Debounced search: wait until typing pauses before touching the URL.
  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === lastPushedQ.current) return;
    const timer = setTimeout(() => {
      lastPushedQ.current = trimmed;
      const href = leadsHref({ q: trimmed, status, sort, page: 1 });
      startTransition(() => router.replace(href, { scroll: false }));
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search, status, sort, router]);

  const hasFilters = Boolean(q || status || sort !== "newest");

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative sm:w-80">
        <label htmlFor="lead-search" className="sr-only">
          Search leads
        </label>
        <input
          id="lead-search"
          type="search"
          placeholder="Search name, email or phone"
          className={cx(inputBase, "pr-8")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {isPending && (
          <span
            aria-hidden
            className="absolute top-1/2 right-3 size-3 -translate-y-1/2 animate-spin rounded-full border-2 border-stone-300 border-t-stone-700"
          />
        )}
      </div>

      <div className="flex gap-2">
        <label htmlFor="lead-status" className="sr-only">
          Filter by status
        </label>
        <select
          id="lead-status"
          className={cx(inputBase, "w-auto pr-8")}
          value={status ?? ""}
          onChange={(e) => navigate({ status: (e.target.value || null) as LeadStatus | null })}
        >
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>

        <label htmlFor="lead-sort" className="sr-only">
          Sort by created date
        </label>
        <select
          id="lead-sort"
          className={cx(inputBase, "w-auto pr-8")}
          value={sort}
          onChange={(e) => navigate({ sort: e.target.value as SortOrder })}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              lastPushedQ.current = "";
              startTransition(() => router.replace("/leads", { scroll: false }));
            }}
            className="px-2 text-sm text-stone-500 hover:text-stone-900"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
