import { describe, expect, it } from "vitest";
import { parseQuery, queryTickets, getStats, ValidationError, visibleTickets } from "./tickets";

const admin = { email: "admin@tally.test", role: "admin" as const };
const agent = { email: "agent@tally.test", role: "agent" as const };
const q = (s = "") => parseQuery(new URLSearchParams(s));

describe("parseQuery", () => {
  it("applies defaults", () => {
    expect(q()).toMatchObject({ q: "", status: "all", sort: "createdAt", dir: "desc", page: 1, pageSize: 10 });
  });
  it.each(["status=bogus", "priority=x", "sort=password", "dir=up", "page=0", "pageSize=500", "page=1.5"])("rejects %s", (s) => {
    expect(() => q(s)).toThrow(ValidationError);
  });
});

describe("queryTickets", () => {
  it("paginates and reports totals", () => {
    const p1 = queryTickets(q("pageSize=10"), admin);
    expect(p1.items).toHaveLength(10);
    expect(p1.pageCount).toBe(Math.ceil(p1.total / 10));
    const last = queryTickets(q(`pageSize=10&page=${p1.pageCount}`), admin);
    expect(last.items.length).toBeGreaterThan(0);
  });
  it("filters by status and priority", () => {
    const r = queryTickets(q("status=open&priority=urgent&pageSize=50"), admin);
    expect(r.items.every((t) => t.status === "open" && t.priority === "urgent")).toBe(true);
  });
  it("searches subject, customer and id case-insensitively", () => {
    const r = queryTickets(q("q=INVOICE&pageSize=50"), admin);
    expect(r.total).toBeGreaterThan(0);
    expect(r.items.every((t) => /invoice/i.test(t.subject))).toBe(true);
  });
  it("sorts by priority ascending", () => {
    const r = queryTickets(q("sort=priority&dir=asc&pageSize=50"), admin).items.map((t) => t.priority);
    const rank = { low: 0, normal: 1, high: 2, urgent: 3 } as const;
    expect(r.map((p) => rank[p])).toEqual([...r.map((p) => rank[p])].sort((a, b) => a - b));
  });
  it("returns an empty page for no matches", () => {
    expect(queryTickets(q("q=zzzz-nothing"), admin)).toMatchObject({ total: 0, items: [] });
  });
});

describe("authorization", () => {
  it("limits agents to their own tickets", () => {
    const own = visibleTickets(agent);
    expect(own.length).toBeGreaterThan(0);
    expect(own.length).toBeLessThan(visibleTickets(admin).length);
    expect(own.every((t) => t.assignee === agent.email)).toBe(true);
    expect(queryTickets(q("pageSize=50"), agent).items.every((t) => t.assignee === agent.email)).toBe(true);
  });
  it("scopes stats to the viewer", () => {
    expect(getStats(agent).total).toBe(visibleTickets(agent).length);
  });
});
