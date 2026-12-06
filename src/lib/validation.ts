import {
  SORT_OPTIONS,
  isLeadSource,
  isLeadStatus,
  type SortOrder,
} from "./constants";
import type { FieldErrors, LeadInput, LeadListQuery } from "./types";

export type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: FieldErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_RE = /^[+\d\s()-]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function optionalStr(value: unknown): string | null {
  const s = str(value);
  return s === "" ? null : s;
}

function isRealDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/**
 * Validates a create/update payload. Used by the API (authoritative)
 * and by the lead form (instant feedback) so both agree on the rules.
 */
export function validateLeadInput(raw: unknown): ValidationResult<LeadInput> {
  const body = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const fullName = str(body.fullName);
  if (fullName.length < 2) errors.fullName = "Enter the lead's full name.";
  else if (fullName.length > 120) errors.fullName = "Keep the name under 120 characters.";

  const email = str(body.email).toLowerCase();
  if (!email) errors.email = "Email is required.";
  else if (email.length > 254 || !EMAIL_RE.test(email)) errors.email = "That doesn't look like a valid email.";

  const phone = str(body.phone);
  const digits = phone.replace(/\D/g, "");
  if (!phone) errors.phone = "Contact number is required.";
  else if (!PHONE_CHARS_RE.test(phone) || digits.length < 7 || phone.length > 20)
    errors.phone = "Use digits, spaces, +, - or brackets (at least 7 digits).";

  const company = optionalStr(body.company);
  if (company && company.length > 120) errors.company = "Keep the company name under 120 characters.";

  const source = body.source;
  if (!isLeadSource(source)) errors.source = "Pick where this lead came from.";

  const status = body.status;
  if (!isLeadStatus(status)) errors.status = "Pick a status.";

  const followUpDate = optionalStr(body.followUpDate);
  if (followUpDate && !isRealDate(followUpDate)) errors.followUpDate = "Use a valid date.";
  else if (status === "follow_up" && !followUpDate)
    errors.followUpDate = "Set a follow-up date for leads marked Follow-up.";

  const remarks = optionalStr(body.remarks);
  if (remarks && remarks.length > 1000) errors.remarks = "Keep remarks under 1000 characters.";

  if (Object.keys(errors).length > 0 || !isLeadSource(source) || !isLeadStatus(status)) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: { fullName, email, phone, company, source, status, followUpDate, remarks },
  };
}

type RawParams = Record<string, string | string[] | undefined> | URLSearchParams;

function readParam(params: RawParams, key: string): string | undefined {
  if (params instanceof URLSearchParams) return params.get(key) ?? undefined;
  const v = params[key];
  return Array.isArray(v) ? v[0] : v;
}

/** Turns URL search params into a safe, normalised list query. Invalid values fall back to defaults. */
export function parseLeadListQuery(params: RawParams): LeadListQuery {
  const q = (readParam(params, "q") ?? "").trim().slice(0, 100);

  const rawStatus = readParam(params, "status");
  const status = isLeadStatus(rawStatus) ? rawStatus : null;

  const rawSort = readParam(params, "sort");
  const sort: SortOrder = (SORT_OPTIONS as readonly string[]).includes(rawSort ?? "")
    ? (rawSort as SortOrder)
    : "newest";

  const rawPage = Number.parseInt(readParam(params, "page") ?? "1", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  return { q, status, sort, page };
}
