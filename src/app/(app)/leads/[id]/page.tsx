import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { DeleteLeadButton } from "@/components/DeleteLeadButton";
import { StatusBadge } from "@/components/StatusBadge";
import { buttonSecondary, panel } from "@/components/ui";
import { SOURCE_LABEL } from "@/lib/constants";
import { daysFromToday, formatDate, formatPlainDate } from "@/lib/format";
import { getLead } from "@/lib/leads";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };

// Deduplicates the query between generateMetadata and the page in one request.
const loadLead = cache(async (id: string) => getLead(await createClient(), id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lead = await loadLead((await params).id);
  return { title: lead?.fullName ?? "Lead" };
}

// SSR: the lead is fetched on the server and arrives as HTML.
export default async function LeadDetailPage({ params }: Props) {
  const { id } = await params;
  const lead = await loadLead(id);
  if (!lead) notFound();

  const followUpDays = lead.followUpDate ? daysFromToday(lead.followUpDate) : null;
  const isOpen = lead.status !== "converted" && lead.status !== "lost";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/leads" className="text-[13px] text-stone-500 hover:text-stone-900">
          ← Leads
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight">{lead.fullName}</h1>
            <p className="mt-1 text-sm text-stone-500">{lead.company ?? "No company"}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/leads/${lead.id}/edit`} className={buttonSecondary}>
              Edit
            </Link>
            <DeleteLeadButton id={lead.id} name={lead.fullName} />
          </div>
        </div>
      </div>

      <dl className={`${panel} grid gap-x-6 gap-y-5 p-5 sm:grid-cols-2`}>
        <Item label="Status">
          <StatusBadge status={lead.status} />
        </Item>
        <Item label="Follow-up">
          {lead.followUpDate ? (
            <span className={isOpen && followUpDays! < 0 ? "font-medium text-accent" : undefined}>
              {formatPlainDate(lead.followUpDate)}
              {isOpen && followUpDays! < 0 && ` · ${Math.abs(followUpDays!)}d overdue`}
            </span>
          ) : (
            <span className="text-stone-400">Not scheduled</span>
          )}
        </Item>
        <Item label="Email">
          <a href={`mailto:${lead.email}`} className="hover:underline">
            {lead.email}
          </a>
        </Item>
        <Item label="Contact number">
          <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} className="font-mono hover:underline">
            {lead.phone}
          </a>
        </Item>
        <Item label="Lead source">{SOURCE_LABEL[lead.source]}</Item>
        <Item label="Created">{formatDate(lead.createdAt)}</Item>
        <div className="sm:col-span-2">
          <Item label="Remarks">
            {lead.remarks ? (
              <p className="whitespace-pre-wrap">{lead.remarks}</p>
            ) : (
              <span className="text-stone-400">None</span>
            )}
          </Item>
        </div>
      </dl>

      {lead.updatedAt !== lead.createdAt && (
        <p className="text-right text-[12px] text-stone-400">Last updated {formatDate(lead.updatedAt)}</p>
      )}
    </div>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[12px] font-medium tracking-wide text-stone-500 uppercase">{label}</dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  );
}
