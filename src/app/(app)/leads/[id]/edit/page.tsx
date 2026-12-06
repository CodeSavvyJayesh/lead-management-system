import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadForm } from "@/components/LeadForm";
import { getLead } from "@/lib/leads";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit lead" };

type Props = { params: Promise<{ id: string }> };

// SSR loads the current values; the form itself is a Client Component.
export default async function EditLeadPage({ params }: Props) {
  const { id } = await params;
  const lead = await getLead(await createClient(), id);
  if (!lead) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href={`/leads/${lead.id}`} className="text-[13px] text-stone-500 hover:text-stone-900">
          ← {lead.fullName}
        </Link>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">Edit lead</h1>
      </div>
      <LeadForm lead={lead} />
    </div>
  );
}
