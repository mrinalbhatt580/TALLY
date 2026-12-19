import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md p-10">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-ink-soft">That address doesn&apos;t exist. Head back to your dashboard.</p>
      <Link href="/dashboard" className="mt-4 inline-block font-medium text-brand underline">Go to dashboard</Link>
    </main>
  );
}
