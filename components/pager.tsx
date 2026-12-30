import Link from "next/link";

export const pageOf = (query: Record<string, string | undefined>) => Math.max(1, Math.min(10_000, Math.floor(Number(query.page)) || 1));

export function Pager({ query, count, size }: { query: Record<string, string | undefined>; count: number; size: number }) {
  const page = pageOf(query);
  const last = Math.max(1, Math.ceil(count / size));
  if (last === 1) return null;
  const to = (n: number) => `?${new URLSearchParams({ ...(query as Record<string, string>), page: String(n) })}`;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center gap-4">
      {page > 1 && <Link className="btn btn-line btn-small" href={to(page - 1)}>Newer</Link>}
      <span className="tabular-nums">Page {page} of {last}</span>
      {page < last && <Link className="btn btn-line btn-small" href={to(page + 1)}>Older</Link>}
    </nav>
  );
}
