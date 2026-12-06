import type { Metadata } from "next";
import Link from "next/link";
import { LeadForm } from "@/components/LeadForm";

export const metadata: Metadata = { title: "New lead" };

export default function NewLeadPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/leads" className="text-[13px] text-stone-500 hover:text-stone-900">
          ← Leads
        </Link>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">New lead</h1>
      </div>
      <LeadForm />
    </div>
  );
}
