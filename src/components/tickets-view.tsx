"use client";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { TicketsTable } from "@/components/tickets-table";
import type { SortKey, TicketPage } from "@/lib/tickets";

export function TicketsView() {
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [sort, setSort] = useState<SortKey>("createdAt");
  const [dir, setDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<TicketPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedQ(q); setPage(1); }, 250);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ q: debouncedQ, status, priority, sort, dir, page: String(page) });
    fetch(`/api/tickets?${params}`, { signal: ctrl.signal })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok) throw new Error(body?.error ?? "Couldn't load tickets.");
        setData(body);
      })
      .catch((e) => { if (e.name !== "AbortError") setError(e.message || "Couldn't load tickets."); })
      .finally(() => { if (!ctrl.signal.aborted) setLoading(false); });
    return () => ctrl.abort();
  }, [debouncedQ, status, priority, sort, dir, page, retry]);

  const onSort = useCallback((key: SortKey) => {
    setPage(1);
    setSort((prev) => {
      if (prev === key) setDir((d) => (d === "asc" ? "desc" : "asc"));
      else setDir("asc");
      return key;
    });
  }, []);

  function clearFilters() { setQ(""); setDebouncedQ(""); setStatus("all"); setPriority("all"); setPage(1); }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1 space-y-1.5">
          <label htmlFor="search" className="text-sm font-medium">Search</label>
          <Input id="search" type="search" placeholder="Subject, customer or ticket ID" value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="status" className="text-sm font-medium">Status</label>
          <Select id="status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="all">All</option><option value="open">Open</option><option value="pending">Pending</option><option value="resolved">Resolved</option>
          </Select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="priority" className="text-sm font-medium">Priority</label>
          <Select id="priority" value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }}>
            <option value="all">All</option><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option>
          </Select>
        </div>
      </div>

      <div aria-live="polite" aria-busy={loading}>
        {error ? (
          <div role="alert" className="rounded-panel border border-line bg-surface p-6">
            <p className="font-medium">Tickets didn&apos;t load</p>
            <p className="text-sm text-ink-soft">{error}</p>
            <Button className="mt-3" onClick={() => setRetry((n) => n + 1)}>Try again</Button>
          </div>
        ) : loading && !data ? (
          <p className="rounded-panel border border-line bg-surface p-6 text-ink-soft">Loading tickets…</p>
        ) : data && data.total === 0 ? (
          <div className="rounded-panel border border-line bg-surface p-6">
            <p className="font-medium">No tickets match these filters</p>
            <p className="text-sm text-ink-soft">Try a different search or clear the filters.</p>
            <Button variant="secondary" className="mt-3" onClick={clearFilters}>Clear filters</Button>
          </div>
        ) : data ? (
          <div className={loading ? "opacity-60" : undefined}>
            <TicketsTable items={data.items} sort={sort} dir={dir} onSort={onSort} />
            <div className="mt-3 flex items-center justify-between text-sm">
              <p className="text-ink-soft">{data.total} tickets · page {data.page} of {data.pageCount}</p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>Previous</Button>
                <Button variant="secondary" size="sm" disabled={data.page >= data.pageCount} onClick={() => setPage(data.page + 1)}>Next</Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
