import Link from "next/link";
import { leadsHref } from "@/lib/leads-url";
import type { LeadListQuery } from "@/lib/types";
import { cx } from "./ui";

type Props = {
  query: LeadListQuery;
  total: number;
  totalPages: number;
  pageSize: number;
};

/** Page numbers to show: first, last, current ±1, with gaps as null. */
function pageWindow(current: number, last: number): Array<number | null> {
  const pages = new Set([1, last, current - 1, current, current + 1].filter((p) => p >= 1 && p <= last));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: Array<number | null> = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(null);
    out.push(p);
  });
  return out;
}

export function Pagination({ query, total, totalPages, pageSize }: Props) {
  const { page } = query;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const linkClass = "inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm tabular-nums";

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 border-t border-stone-200 px-4 py-3 sm:flex-row"
    >
      <p className="text-[13px] text-stone-500 tabular-nums">
        {from}–{to} of {total}
      </p>
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <PageLink href={leadsHref({ ...query, page: page - 1 })} disabled={page <= 1} className={linkClass}>
            Prev
          </PageLink>
          {pageWindow(page, totalPages).map((p, i) =>
            p === null ? (
              <span key={`gap-${i}`} className="px-1 text-stone-400">
                …
              </span>
            ) : (
              <Link
                key={p}
                href={leadsHref({ ...query, page: p })}
                aria-current={p === page ? "page" : undefined}
                className={cx(
                  linkClass,
                  p === page ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-stone-100",
                )}
              >
                {p}
              </Link>
            ),
          )}
          <PageLink
            href={leadsHref({ ...query, page: page + 1 })}
            disabled={page >= totalPages}
            className={linkClass}
          >
            Next
          </PageLink>
        </div>
      )}
    </nav>
  );
}

function PageLink({
  href,
  disabled,
  className,
  children,
}: {
  href: string;
  disabled: boolean;
  className: string;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span aria-disabled className={cx(className, "text-stone-300")}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={cx(className, "text-stone-700 hover:bg-stone-100")}>
      {children}
    </Link>
  );
}
