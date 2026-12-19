import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { Sidebar } from "@/components/sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <div className="min-h-screen md:flex">
      <Sidebar email={session.email} role={session.role} />
      <main id="main" className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
