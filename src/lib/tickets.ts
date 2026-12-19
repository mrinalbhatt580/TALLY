import { PRIORITIES, STATUSES, TICKETS, ANCHOR, type Priority, type Status, type Ticket, type Viewer } from "./data";

export type SortKey = "createdAt" | "priority" | "status" | "customer";
export interface TicketQuery {
  q: string;
  status: Status | "all";
  priority: Priority | "all";
  sort: SortKey;
  dir: "asc" | "desc";
  page: number;
  pageSize: number;
}
export interface TicketPage {
  items: Ticket[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export class ValidationError extends Error {}

const SORT_KEYS: SortKey[] = ["createdAt", "priority", "status", "customer"];
const PRIORITY_RANK: Record<Priority, number> = { low: 0, normal: 1, high: 2, urgent: 3 };

function intParam(raw: string | null, name: string, min: number, max: number, fallback: number) {
  if (raw === null || raw === "") return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) throw new ValidationError(`${name} must be a whole number from ${min} to ${max}`);
  return n;
}

/** Validates untrusted query-string input. Throws ValidationError on bad values. */
export function parseQuery(params: URLSearchParams): TicketQuery {
  const q = (params.get("q") ?? "").trim();
  if (q.length > 80) throw new ValidationError("q must be 80 characters or fewer");
  const status = params.get("status") ?? "all";
  if (status !== "all" && !STATUSES.includes(status as Status)) throw new ValidationError("status is not valid");
  const priority = params.get("priority") ?? "all";
  if (priority !== "all" && !PRIORITIES.includes(priority as Priority)) throw new ValidationError("priority is not valid");
  const sort = params.get("sort") ?? "createdAt";
  if (!SORT_KEYS.includes(sort as SortKey)) throw new ValidationError("sort is not valid");
  const dir = params.get("dir") ?? "desc";
  if (dir !== "asc" && dir !== "desc") throw new ValidationError("dir must be asc or desc");
  return {
    q,
    status: status as TicketQuery["status"],
    priority: priority as TicketQuery["priority"],
    sort: sort as SortKey,
    dir,
    page: intParam(params.get("page"), "page", 1, 1000, 1),
    pageSize: intParam(params.get("pageSize"), "pageSize", 1, 50, 10),
  };
}

/** Authorization rule: admins see everything, agents only tickets assigned to them. */
export function visibleTickets(viewer: Viewer): Ticket[] {
  return viewer.role === "admin" ? TICKETS : TICKETS.filter((t) => t.assignee === viewer.email);
}

export function queryTickets(query: TicketQuery, viewer: Viewer): TicketPage {
  const needle = query.q.toLowerCase();
  let rows = visibleTickets(viewer).filter(
    (t) =>
      (query.status === "all" || t.status === query.status) &&
      (query.priority === "all" || t.priority === query.priority) &&
      (!needle || `${t.id} ${t.subject} ${t.customer}`.toLowerCase().includes(needle)),
  );
  const sign = query.dir === "asc" ? 1 : -1;
  rows = [...rows].sort((a, b) => {
    switch (query.sort) {
      case "priority":
        return sign * (PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
      case "createdAt":
        return sign * a.createdAt.localeCompare(b.createdAt);
      default:
        return sign * String(a[query.sort]).localeCompare(String(b[query.sort]));
    }
  });
  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(query.page, pageCount);
  const start = (page - 1) * query.pageSize;
  return { items: rows.slice(start, start + query.pageSize), total, page, pageSize: query.pageSize, pageCount };
}

export function getStats(viewer: Viewer) {
  const rows = visibleTickets(viewer);
  const count = (s: Status) => rows.filter((t) => t.status === s).length;
  const scored = rows.filter((t) => t.csat !== null);
  const perDay = Array.from({ length: 14 }, (_, i) => {
    const dayStart = ANCHOR - (13 - i) * 86400000;
    const n = rows.filter((t) => {
      const ts = Date.parse(t.createdAt);
      return ts >= dayStart - 86400000 + 1 && ts <= dayStart;
    }).length;
    return { label: new Date(dayStart).toISOString().slice(5, 10), count: n };
  });
  return {
    total: rows.length,
    open: count("open"),
    pending: count("pending"),
    resolved: count("resolved"),
    urgentOpen: rows.filter((t) => t.priority === "urgent" && t.status !== "resolved").length,
    avgCsat: scored.length ? scored.reduce((s, t) => s + (t.csat ?? 0), 0) / scored.length : null,
    perDay,
  };
}
