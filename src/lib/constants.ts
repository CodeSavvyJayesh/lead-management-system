export const LEAD_STATUSES = ["new", "contacted", "follow_up", "converted", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  follow_up: "Follow-up",
  converted: "Converted",
  lost: "Lost",
};

export const LEAD_SOURCES = [
  "website",
  "referral",
  "social_media",
  "email_campaign",
  "cold_call",
  "trade_show",
  "other",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const SOURCE_LABEL: Record<LeadSource, string> = {
  website: "Website",
  referral: "Referral",
  social_media: "Social media",
  email_campaign: "Email campaign",
  cold_call: "Cold call",
  trade_show: "Trade show",
  other: "Other",
};

export const SORT_OPTIONS = ["newest", "oldest"] as const;
export type SortOrder = (typeof SORT_OPTIONS)[number];

export const PAGE_SIZE = 10;

/** Dates are shown and compared in the company's local time. */
export const APP_TIME_ZONE = "Asia/Kolkata";

export function isLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === "string" && (LEAD_STATUSES as readonly string[]).includes(value);
}

export function isLeadSource(value: unknown): value is LeadSource {
  return typeof value === "string" && (LEAD_SOURCES as readonly string[]).includes(value);
}
