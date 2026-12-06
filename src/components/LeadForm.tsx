"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  SOURCE_LABEL,
  STATUS_LABEL,
  type LeadSource,
  type LeadStatus,
} from "@/lib/constants";
import type { ApiError, FieldErrors, Lead, LeadField } from "@/lib/types";
import { validateLeadInput } from "@/lib/validation";
import { buttonPrimary, buttonSecondary, cx, inputBase, labelBase, panel } from "./ui";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  source: LeadSource;
  status: LeadStatus;
  followUpDate: string;
  remarks: string;
};

function toFormState(lead?: Lead): FormState {
  return {
    fullName: lead?.fullName ?? "",
    email: lead?.email ?? "",
    phone: lead?.phone ?? "",
    company: lead?.company ?? "",
    source: lead?.source ?? "website",
    status: lead?.status ?? "new",
    followUpDate: lead?.followUpDate ?? "",
    remarks: lead?.remarks ?? "",
  };
}

type Props = { lead?: Lead };

/**
 * CSR: create and edit share this form. Validation runs in the browser for instant
 * feedback, then again in the API route — the server's answer is the one that counts.
 */
export function LeadForm({ lead }: Props) {
  const router = useRouter();
  const isEdit = Boolean(lead);
  const [form, setForm] = useState<FormState>(() => toFormState(lead));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    // Changing status can resolve the "follow-up needs a date" error too.
    setErrors((e) => ({ ...e, [key]: undefined, ...(key === "status" ? { followUpDate: undefined } : {}) }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const check = validateLeadInput(form);
    if (!check.ok) {
      setErrors(check.errors);
      focusFirstError(check.errors);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/leads/${lead!.id}` : "/api/leads", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.data),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as Partial<ApiError>;
        if (res.status === 401) {
          router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
          return;
        }
        setErrors(body.fieldErrors ?? {});
        setFormError(body.error ?? "Couldn't save the lead. Please try again.");
        return;
      }

      const saved = (await res.json()) as Lead;
      router.push(`/leads/${saved.id}`);
      router.refresh();
    } catch {
      setFormError("Network error — your changes weren't saved.");
    } finally {
      setSaving(false);
    }
  }

  const needsDate = form.status === "follow_up";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError && (
        <p role="alert" className="rounded-md bg-accent-soft px-3 py-2 text-sm text-accent">
          {formError}
        </p>
      )}

      <fieldset className={cx(panel, "grid gap-4 p-5 sm:grid-cols-2")}>
        <legend className="sr-only">Contact details</legend>
        <h2 className="text-sm font-semibold sm:col-span-2">Contact</h2>

        <Field id="fullName" label="Full name" error={errors.fullName}>
          <input
            id="fullName"
            className={inputBase}
            value={form.fullName}
            onChange={(e) => set("fullName", e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            autoComplete="off"
          />
        </Field>
        <Field id="company" label="Company" optional error={errors.company}>
          <input
            id="company"
            className={inputBase}
            value={form.company}
            onChange={(e) => set("company", e.target.value)}
            aria-invalid={Boolean(errors.company)}
            autoComplete="off"
          />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <input
            id="email"
            type="email"
            className={inputBase}
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
            autoComplete="off"
          />
        </Field>
        <Field id="phone" label="Contact number" error={errors.phone}>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            placeholder="+91 98200 12345"
            className={cx(inputBase, "font-mono")}
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            autoComplete="off"
          />
        </Field>
      </fieldset>

      <fieldset className={cx(panel, "grid gap-4 p-5 sm:grid-cols-3")}>
        <legend className="sr-only">Pipeline</legend>
        <h2 className="text-sm font-semibold sm:col-span-3">Pipeline</h2>

        <Field id="source" label="Lead source" error={errors.source}>
          <select
            id="source"
            className={inputBase}
            value={form.source}
            onChange={(e) => set("source", e.target.value as LeadSource)}
          >
            {LEAD_SOURCES.map((s) => (
              <option key={s} value={s}>
                {SOURCE_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="status" label="Status" error={errors.status}>
          <select
            id="status"
            className={inputBase}
            value={form.status}
            onChange={(e) => set("status", e.target.value as LeadStatus)}
          >
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field
          id="followUpDate"
          label="Follow-up date"
          optional={!needsDate}
          error={errors.followUpDate}
        >
          <input
            id="followUpDate"
            type="date"
            className={inputBase}
            value={form.followUpDate}
            onChange={(e) => set("followUpDate", e.target.value)}
            aria-invalid={Boolean(errors.followUpDate)}
          />
        </Field>

        <div className="sm:col-span-3">
          <Field id="remarks" label="Remarks" optional error={errors.remarks}>
            <textarea
              id="remarks"
              rows={4}
              maxLength={1000}
              className={cx(inputBase, "h-auto py-2")}
              value={form.remarks}
              onChange={(e) => set("remarks", e.target.value)}
              aria-invalid={Boolean(errors.remarks)}
              placeholder="Requirements, budget, who to speak to…"
            />
          </Field>
          <p className="mt-1 text-right text-[12px] text-stone-400 tabular-nums">{form.remarks.length}/1000</p>
        </div>
      </fieldset>

      <div className="flex items-center justify-end gap-2">
        <Link href={isEdit ? `/leads/${lead!.id}` : "/leads"} className={buttonSecondary}>
          Cancel
        </Link>
        <button type="submit" disabled={saving} className={buttonPrimary}>
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create lead"}
        </button>
      </div>
    </form>
  );
}

function focusFirstError(errors: FieldErrors) {
  const order: LeadField[] = ["fullName", "company", "email", "phone", "source", "status", "followUpDate", "remarks"];
  const first = order.find((f) => errors[f]);
  if (first) document.getElementById(first)?.focus();
}

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelBase}>
        {label}
        {optional && <span className="ml-1 font-normal text-stone-400">optional</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
