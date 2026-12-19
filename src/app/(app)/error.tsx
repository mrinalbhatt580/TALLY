"use client";
import { Button } from "@/components/ui/button";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-panel border border-line bg-surface p-6">
      <h1 className="text-lg font-semibold">This page couldn&apos;t load</h1>
      <p className="mt-1 text-sm text-ink-soft">Something failed on our side. Try again; if it keeps happening, refresh the page.</p>
      <Button className="mt-4" onClick={reset}>Try again</Button>
    </div>
  );
}
