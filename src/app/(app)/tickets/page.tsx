import type { Metadata } from "next";
import { TicketsView } from "@/components/tickets-view";

export const metadata: Metadata = { title: "Tickets" };

export default function TicketsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Tickets</h1>
      <TicketsView />
    </div>
  );
}
