import type { LeadListQuery } from "./types";

/**
 * Builds a /leads URL from a list query, omitting defaults so URLs stay short.
 * Shared by the server-rendered pagination and the client-side filter bar.
 */
export function leadsHref(query: Partial<LeadListQuery>): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const qs = params.toString();
  return qs ? `/leads?${qs}` : "/leads";
}
