import type { Role } from "./auth";

export type Status = "open" | "pending" | "resolved";
export type Priority = "low" | "normal" | "high" | "urgent";
export interface Ticket {
  id: string;
  subject: string;
  customer: string;
  status: Status;
  priority: Priority;
  assignee: string;
  channel: "email" | "chat" | "phone";
  createdAt: string; // ISO
  csat: number | null;
}
export interface Viewer {
  email: string;
  role: Role;
}

export const STATUSES: Status[] = ["open", "pending", "resolved"];
export const PRIORITIES: Priority[] = ["low", "normal", "high", "urgent"];
export const ANCHOR = Date.UTC(2026, 11, 18); // fixed so the demo data is stable

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SUBJECTS = [
  "Invoice shows duplicate charge",
  "Cannot reset password",
  "Export to CSV times out",
  "Webhook deliveries failing",
  "Need to add seats to plan",
  "Dashboard loads slowly",
  "SSO login loops back",
  "Refund for annual plan",
  "API returns 429 too early",
  "Change billing email",
  "Data missing after import",
  "Mobile app crashes on launch",
];
const CUSTOMERS = ["Northwind", "Brightpath", "Kestrel Labs", "Olive & Co", "Harbor Freight Co-op", "Lumen Health", "Fieldnote", "Parallel Ink", "Tidewater", "Ardent Works"];
const ASSIGNEES = ["agent@tally.test", "sam@tally.test"];
const CHANNELS: Ticket["channel"][] = ["email", "chat", "phone"];

function build(): Ticket[] {
  const rand = mulberry32(42);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
  return Array.from({ length: 64 }, (_, i) => {
    const status = pick<Status>(["open", "open", "pending", "resolved", "resolved"]);
    const created = ANCHOR - Math.floor(rand() * 14 * 86400000) - Math.floor(rand() * 3600000 * 10);
    return {
      id: `T-${1001 + i}`,
      subject: pick(SUBJECTS),
      customer: pick(CUSTOMERS),
      status,
      priority: pick<Priority>(["low", "normal", "normal", "high", "urgent"]),
      assignee: pick(ASSIGNEES),
      channel: pick(CHANNELS),
      createdAt: new Date(created).toISOString(),
      csat: status === "resolved" ? 3 + Math.floor(rand() * 3) : null,
    };
  });
}

export const TICKETS: Ticket[] = build();
