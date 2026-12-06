import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PAGE_SIZE, type LeadSource, type LeadStatus } from "./constants";
import type { Lead, LeadInput, LeadListQuery, LeadStats, Paginated } from "./types";

/**
 * Data access for leads. Called by both the REST Route Handlers and the
 * Server Components, so pages never have to HTTP-call their own API.
 * Every query runs with the user's session, so RLS limits rows to their own.
 */

type LeadRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  company: string | null;
  source: LeadSource;
  status: LeadStatus;
  follow_up_date: string | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
};

const LEAD_COLUMNS =
  "id, full_name, email, phone, company, source, status, follow_up_date, remarks, created_at, updated_at";

export class DataError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, { cause });
    this.name = "DataError";
  }
}

function toLead(row: LeadRow): Lead {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    company: row.company,
    source: row.source,
    status: row.status,
    followUpDate: row.follow_up_date,
    remarks: row.remarks,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRow(input: LeadInput) {
  return {
    full_name: input.fullName,
    email: input.email,
    phone: input.phone,
    company: input.company,
    source: input.source,
    status: input.status,
    follow_up_date: input.followUpDate,
    remarks: input.remarks,
  };
}

/** PostgREST's or() filter uses , ( ) " as syntax and % * as wildcards — strip them from user input. */
function sanitizeSearch(q: string): string {
  return q.replace(/[,()"%*\\]/g, " ").replace(/\s+/g, " ").trim();
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export async function listLeads(supabase: SupabaseClient, query: LeadListQuery): Promise<Paginated<Lead>> {
  const from = (query.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let request = supabase
    .from("leads")
    .select(LEAD_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: query.sort === "oldest" })
    .order("id", { ascending: true })
    .range(from, to);

  if (query.status) request = request.eq("status", query.status);

  const term = sanitizeSearch(query.q);
  if (term) {
    // Quoted so dots, colons and spaces in the term are read as part of the value.
    const pattern = `"%${term}%"`;
    request = request.or(`full_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`);
  }

  const { data, count, error } = await request;

  // Asking for a page past the end makes PostgREST answer 416 (PGRST103); treat it as empty.
  if (error && error.code !== "PGRST103") throw new DataError("Could not load leads", error);

  const total = count ?? 0;
  return {
    items: ((data ?? []) as LeadRow[]).map(toLead),
    page: query.page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getLead(supabase: SupabaseClient, id: string): Promise<Lead | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await supabase.from("leads").select(LEAD_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new DataError("Could not load lead", error);
  return data ? toLead(data as LeadRow) : null;
}

export async function createLead(supabase: SupabaseClient, input: LeadInput): Promise<Lead> {
  // user_id defaults to auth.uid() in the database.
  const { data, error } = await supabase.from("leads").insert(toRow(input)).select(LEAD_COLUMNS).single();
  if (error) throw new DataError("Could not create lead", error);
  return toLead(data as LeadRow);
}

export async function updateLead(supabase: SupabaseClient, id: string, input: LeadInput): Promise<Lead | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await supabase
    .from("leads")
    .update(toRow(input))
    .eq("id", id)
    .select(LEAD_COLUMNS)
    .maybeSingle();
  if (error) throw new DataError("Could not update lead", error);
  return data ? toLead(data as LeadRow) : null;
}

/** Returns false when no row was deleted (missing, or not owned by this user). */
export async function deleteLead(supabase: SupabaseClient, id: string): Promise<boolean> {
  if (!isUuid(id)) return false;
  const { data, error } = await supabase.from("leads").delete().eq("id", id).select("id");
  if (error) throw new DataError("Could not delete lead", error);
  return (data ?? []).length > 0;
}

type StatsRow = {
  total: number;
  new_leads: number;
  contacted: number;
  follow_up: number;
  converted: number;
  lost: number;
};

export async function getLeadStats(supabase: SupabaseClient): Promise<LeadStats> {
  const { data, error } = await supabase.rpc("lead_stats");
  if (error) throw new DataError("Could not load lead statistics", error);

  const row = (Array.isArray(data) ? data[0] : data) as StatsRow | undefined;
  // bigint comes back as a number or numeric string depending on size — normalise.
  const n = (v: unknown) => Number(v ?? 0);
  return {
    total: n(row?.total),
    newLeads: n(row?.new_leads),
    contacted: n(row?.contacted),
    followUp: n(row?.follow_up),
    converted: n(row?.converted),
    lost: n(row?.lost),
  };
}

/** Open leads (not converted/lost) with a follow-up date on or before `untilDate`, soonest first. */
export async function listUpcomingFollowUps(
  supabase: SupabaseClient,
  untilDate: string,
  limit = 6,
): Promise<Lead[]> {
  const { data, error } = await supabase
    .from("leads")
    .select(LEAD_COLUMNS)
    .not("follow_up_date", "is", null)
    .lte("follow_up_date", untilDate)
    .not("status", "in", "(converted,lost)")
    .order("follow_up_date", { ascending: true })
    .limit(limit);
  if (error) throw new DataError("Could not load follow-ups", error);
  return ((data ?? []) as LeadRow[]).map(toLead);
}
