import type { LeadSource, LeadStatus, SortOrder } from "./constants";

export type Lead = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  company: string | null;
  source: LeadSource;
  status: LeadStatus;
  /** YYYY-MM-DD */
  followUpDate: string | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
};

/** What the client sends when creating or updating a lead. */
export type LeadInput = Omit<Lead, "id" | "createdAt" | "updatedAt">;

export type LeadField = keyof LeadInput;
export type FieldErrors = Partial<Record<LeadField, string>>;

export type LeadListQuery = {
  q: string;
  status: LeadStatus | null;
  sort: SortOrder;
  page: number;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type LeadStats = {
  total: number;
  newLeads: number;
  contacted: number;
  followUp: number;
  converted: number;
  lost: number;
};

/** Shape of every error body returned by the REST API. */
export type ApiError = {
  error: string;
  fieldErrors?: FieldErrors;
};
