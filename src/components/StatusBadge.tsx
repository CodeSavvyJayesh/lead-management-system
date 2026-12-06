import { STATUS_LABEL, type LeadStatus } from "@/lib/constants";
import { cx } from "./ui";

const DOT: Record<LeadStatus, string> = {
  new: "bg-sky-500",
  contacted: "bg-violet-500",
  follow_up: "bg-amber-500",
  converted: "bg-emerald-600",
  lost: "bg-stone-400",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-stone-700">
      <span aria-hidden className={cx("size-1.5 rounded-full", DOT[status])} />
      {STATUS_LABEL[status]}
    </span>
  );
}
