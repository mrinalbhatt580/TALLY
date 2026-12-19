import { ArrowDown, ArrowUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Ticket } from "@/lib/data";
import type { SortKey } from "@/lib/tickets";

const priorityTone = { low: "neutral", normal: "neutral", high: "signal", urgent: "danger" } as const;
const statusTone = { open: "brand", pending: "signal", resolved: "ok" } as const;

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export interface TicketsTableProps {
  items: Ticket[];
  sort: SortKey;
  dir: "asc" | "desc";
  onSort: (key: SortKey) => void;
}

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "customer", label: "Ticket" },
  { key: "status", label: "Status" },
  { key: "priority", label: "Priority" },
  { key: "createdAt", label: "Created" },
];

export function TicketsTable({ items, sort, dir, onSort }: TicketsTableProps) {
  return (
    <div className="overflow-x-auto rounded-panel border border-line bg-surface">
      <table className="w-full min-w-[560px] text-left text-sm">
        <caption className="sr-only">Support tickets</caption>
        <thead className="border-b border-line bg-paper">
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.key} scope="col" aria-sort={sort === c.key ? (dir === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-2 font-medium">
                <button type="button" onClick={() => onSort(c.key)} className="inline-flex items-center gap-1 rounded-control hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                  {c.label}
                  {sort === c.key && (dir === "asc" ? <ArrowUp size={14} aria-hidden /> : <ArrowDown size={14} aria-hidden />)}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((t) => (
            <tr key={t.id} className="border-b border-line last:border-0">
              <td className="px-4 py-3">
                <p className="font-medium">{t.subject}</p>
                <p className="text-ink-faint">{t.id} · {t.customer}</p>
              </td>
              <td className="px-4 py-3"><Badge tone={statusTone[t.status]}>{t.status}</Badge></td>
              <td className="px-4 py-3"><Badge tone={priorityTone[t.priority]}>{t.priority}</Badge></td>
              <td className="px-4 py-3 text-ink-soft">{fmt.format(new Date(t.createdAt))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
