import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import { getStats } from "@/lib/tickets";
import { Card } from "@/components/ui/card";
import { VolumeChart } from "@/components/volume-chart";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = (await getSession())!;
  const s = getStats(session);
  const figures = [
    { label: "Open", value: s.open },
    { label: "Waiting on customer", value: s.pending },
    { label: "Urgent and unresolved", value: s.urgentOpen },
    { label: "Average satisfaction", value: s.avgCsat === null ? "–" : `${s.avgCsat.toFixed(1)} / 5` },
  ];
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold">{s.open + s.pending} tickets need attention</h1>
        <p className="mt-1 text-ink-soft">
          {session.role === "admin" ? "Showing every ticket in the team." : "Showing tickets assigned to you."}
        </p>
      </header>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {figures.map((f) => (
          <Card key={f.label} className="p-4">
            <dt className="text-sm text-ink-soft">{f.label}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold">{f.value}</dd>
          </Card>
        ))}
      </dl>
      <Card className="p-4 md:p-6">
        <h2 className="text-lg font-semibold">New tickets per day, last 14 days</h2>
        <VolumeChart data={s.perDay} />
      </Card>
    </div>
  );
}
