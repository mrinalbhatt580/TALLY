import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = searchParams.next && /^\/(?!\/)/.test(searchParams.next) ? searchParams.next : "/dashboard";
  return (
    <main className="mx-auto grid min-h-screen max-w-md content-center gap-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Tally</h1>
        <p className="mt-1 text-ink-soft">Sign in to see your support queue.</p>
      </div>
      <LoginForm next={next} />
    </main>
  );
}
