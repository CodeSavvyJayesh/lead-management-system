import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LeadFilters } from "@/components/LeadFilters";
import { LeadsTable } from "@/components/LeadsTable";
import { Pagination } from "@/components/Pagination";
import { buttonPrimary, panel } from "@/components/ui";
import { STATUS_LABEL } from "@/lib/constants";
import { listLeads } from "@/lib/leads";
import { leadsHref } from "@/lib/leads-url";
import { createClient } from "@/lib/supabase/server";
import { parseLeadListQuery } from "@/lib/validation";

export const metadata: Metadata = { title: "Leads" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// SSR: the URL (?q=&status=&sort=&page=) is the single source of truth for what's shown.
export default async function LeadsPage({ searchParams }: Props) {
  const query = parseLeadListQuery(await searchParams);
  const supabase = await createClient();
  const result = await listLeads(supabase, query);

  // e.g. deleting the last lead on the last page — jump back to a page that exists.
  if (result.items.length === 0 && result.total > 0 && query.page > result.totalPages) {
    redirect(leadsHref({ ...query, page: result.totalPages }));
  }

  const isFiltered = Boolean(query.q || query.status);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Leads</h1>
          <p className="mt-1 text-sm text-stone-500">
            {result.total} {result.total === 1 ? "lead" : "leads"}
            {query.status ? ` marked ${STATUS_LABEL[query.status]}` : ""}
            {query.q ? ` matching “${query.q}”` : ""}
          </p>
        </div>
        <Link href="/leads/new" className={buttonPrimary}>
          Add lead
        </Link>
      </div>

      <LeadFilters q={query.q} status={query.status} sort={query.sort} />

      <div className={panel}>
        {result.items.length > 0 ? (
          <>
            <LeadsTable leads={result.items} />
            <Pagination
              query={query}
              total={result.total}
              totalPages={result.totalPages}
              pageSize={result.pageSize}
            />
          </>
        ) : (
          <EmptyState filtered={isFiltered} />
        )}
      </div>
    </div>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="px-4 py-14 text-center">
      {filtered ? (
        <>
          <p className="text-sm font-medium">No leads match these filters</p>
          <Link href="/leads" className="mt-2 inline-block text-sm text-accent hover:underline">
            Clear filters
          </Link>
        </>
      ) : (
        <>
          <p className="text-sm font-medium">No leads yet</p>
          <p className="mt-1 text-sm text-stone-500">Add an enquiry to start tracking it here.</p>
          <Link href="/leads/new" className={`${buttonPrimary} mt-4`}>
            Add lead
          </Link>
        </>
      )}
    </div>
  );
}
