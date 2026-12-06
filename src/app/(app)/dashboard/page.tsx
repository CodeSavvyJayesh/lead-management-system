import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { buttonPrimary, cx, panel } from "@/components/ui";
import { STATUS_LABEL, type LeadStatus } from "@/lib/constants";
import { daysFromToday, formatPlainDate, todayYmd } from "@/lib/format";
import { getLeadStats, listUpcomingFollowUps } from "@/lib/leads";
import { createClient } from "@/lib/supabase/server";
import type { LeadStats } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard" };

// SSR: rendered on every request with the signed-in user's data.
export default async function DashboardPage() {
  const supabase = await createClient();
  const [stats, followUps] = await Promise.all([
    getLeadStats(supabase),
    listUpcomingFollowUps(supabase, todayYmd(7)),
  ]);

  const cards: Array<{ label: string; value: number; href: string }> = [
    { label: "Total leads", value: stats.total, href: "/leads" },
    { label: STATUS_LABEL.new, value: stats.newLeads, href: "/leads?status=new" },
    { label: STATUS_LABEL.follow_up, value: stats.followUp, href: "/leads?status=follow_up" },
    { label: STATUS_LABEL.converted, value: stats.converted, href: "/leads?status=converted" },
    { label: STATUS_LABEL.lost, value: stats.lost, href: "/leads?status=lost" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-stone-500">{conversionSummary(stats)}</p>
        </div>
        <Link href="/leads/new" className={buttonPrimary}>
          Add lead
        </Link>
      </div>

      <section aria-label="Lead statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={cx(panel, "group p-4 transition-colors hover:border-stone-300")}
          >
            <p className="text-[13px] text-stone-500 group-hover:text-stone-700">{card.label}</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums">{card.value}</p>
          </Link>
        ))}
      </section>

      {stats.total > 0 && <Pipeline stats={stats} />}

      <section className={panel}>
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
          <h2 className="text-sm font-semibold">Follow-ups due this week</h2>
          <Link href="/leads?status=follow_up" className="text-[13px] text-stone-500 hover:text-stone-900">
            All follow-ups
          </Link>
        </div>
        {followUps.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-stone-500">
            Nothing due in the next 7 days.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {followUps.map((lead) => {
              const days = daysFromToday(lead.followUpDate!);
              return (
                <li key={lead.id}>
                  <Link
                    href={`/leads/${lead.id}`}
                    className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-stone-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{lead.fullName}</p>
                      <p className="truncate text-[13px] text-stone-500">{lead.company ?? lead.email}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4">
                      <StatusBadge status={lead.status} />
                      <span
                        className={cx(
                          "w-28 text-right text-[13px] tabular-nums",
                          days < 0 ? "font-medium text-accent" : "text-stone-600",
                        )}
                      >
                        {relativeDay(days, lead.followUpDate!)}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function conversionSummary(stats: LeadStats): string {
  const closed = stats.converted + stats.lost;
  if (stats.total === 0) return "No leads yet. Add your first enquiry to start tracking.";
  if (closed === 0) return `${stats.total} leads in the pipeline, none closed yet.`;
  const rate = Math.round((stats.converted / closed) * 100);
  return `${rate}% of closed leads converted (${stats.converted} of ${closed}).`;
}

function relativeDay(days: number, ymd: string): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 0) return `${Math.abs(days)}d overdue`;
  return formatPlainDate(ymd);
}

const PIPELINE: Array<{ key: keyof LeadStats; status: LeadStatus; color: string }> = [
  { key: "newLeads", status: "new", color: "bg-sky-500" },
  { key: "contacted", status: "contacted", color: "bg-violet-500" },
  { key: "followUp", status: "follow_up", color: "bg-amber-500" },
  { key: "converted", status: "converted", color: "bg-emerald-600" },
  { key: "lost", status: "lost", color: "bg-stone-300" },
];

function Pipeline({ stats }: { stats: LeadStats }) {
  return (
    <section aria-label="Pipeline breakdown" className={cx(panel, "p-4")}>
      <div className="flex h-2 overflow-hidden rounded-full bg-stone-100">
        {PIPELINE.map(({ key, color }) =>
          stats[key] > 0 ? (
            <div key={key} className={color} style={{ width: `${(stats[key] / stats.total) * 100}%` }} />
          ) : null,
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-stone-600">
        {PIPELINE.map(({ key, status, color }) => (
          <li key={key} className="flex items-center gap-1.5">
            <span aria-hidden className={cx("size-2 rounded-sm", color)} />
            {STATUS_LABEL[status]}
            <span className="font-mono tabular-nums text-stone-900">{stats[key]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
