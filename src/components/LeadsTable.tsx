import Link from "next/link";
import { SOURCE_LABEL } from "@/lib/constants";
import { formatDate, formatPlainDate } from "@/lib/format";
import type { Lead } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

export function LeadsTable({ leads }: { leads: Lead[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-stone-200 text-[12px] font-medium tracking-wide text-stone-500 uppercase">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-medium">Lead</th>
            <th scope="col" className="hidden px-4 py-2.5 font-medium md:table-cell">Contact</th>
            <th scope="col" className="hidden px-4 py-2.5 font-medium lg:table-cell">Company</th>
            <th scope="col" className="hidden px-4 py-2.5 font-medium xl:table-cell">Source</th>
            <th scope="col" className="px-4 py-2.5 font-medium">Status</th>
            <th scope="col" className="hidden px-4 py-2.5 font-medium sm:table-cell">Follow-up</th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {leads.map((lead) => (
            <tr key={lead.id} className="group hover:bg-stone-50">
              <td className="max-w-64 px-4 py-3">
                <Link href={`/leads/${lead.id}`} className="block truncate font-medium hover:underline">
                  {lead.fullName}
                </Link>
                <span className="block truncate text-[13px] text-stone-500 md:hidden">{lead.email}</span>
              </td>
              <td className="hidden max-w-64 px-4 py-3 md:table-cell">
                <span className="block truncate">{lead.email}</span>
                <span className="block font-mono text-[12px] text-stone-500">{lead.phone}</span>
              </td>
              <td className="hidden max-w-48 truncate px-4 py-3 text-stone-700 lg:table-cell">
                {lead.company ?? <span className="text-stone-400">—</span>}
              </td>
              <td className="hidden px-4 py-3 text-stone-700 xl:table-cell">{SOURCE_LABEL[lead.source]}</td>
              <td className="px-4 py-3">
                <StatusBadge status={lead.status} />
              </td>
              <td className="hidden px-4 py-3 whitespace-nowrap text-stone-700 tabular-nums sm:table-cell">
                {lead.followUpDate ? formatPlainDate(lead.followUpDate) : <span className="text-stone-400">—</span>}
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap text-stone-500 tabular-nums">
                {formatDate(lead.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
