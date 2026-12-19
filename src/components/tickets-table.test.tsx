import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TicketsTable } from "./tickets-table";
import type { Ticket } from "@/lib/data";

const items: Ticket[] = [
  { id: "T-1", subject: "Cannot reset password", customer: "Northwind", status: "open", priority: "urgent", assignee: "agent@tally.test", channel: "email", createdAt: "2026-12-10T10:00:00.000Z", csat: null },
  { id: "T-2", subject: "Refund for annual plan", customer: "Tidewater", status: "resolved", priority: "low", assignee: "agent@tally.test", channel: "chat", createdAt: "2026-12-11T10:00:00.000Z", csat: 5 },
];

describe("TicketsTable", () => {
  it("renders a row per ticket with status and priority", () => {
    render(<TicketsTable items={items} sort="createdAt" dir="desc" onSort={() => {}} />);
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByText("Cannot reset password")).toBeInTheDocument();
    expect(screen.getByText("urgent")).toBeInTheDocument();
  });
  it("exposes sort state and calls onSort", async () => {
    const onSort = vi.fn();
    render(<TicketsTable items={items} sort="createdAt" dir="desc" onSort={onSort} />);
    expect(screen.getByRole("columnheader", { name: /created/i })).toHaveAttribute("aria-sort", "descending");
    await userEvent.click(screen.getByRole("button", { name: /priority/i }));
    expect(onSort).toHaveBeenCalledWith("priority");
  });
});
