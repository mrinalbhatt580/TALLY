"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Inbox, Sparkles, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tickets", label: "Tickets", icon: Inbox },
  { href: "/assistant", label: "Assistant", icon: Sparkles },
];

export function Sidebar({ email, role }: { email: string; role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="border-b border-line bg-surface md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:rounded-control focus:bg-surface focus:p-2">
        Skip to content
      </a>
      <div className="flex items-center justify-between p-4 md:block">
        <span className="font-display text-xl font-semibold text-brand">Tally</span>
        <Button variant="ghost" size="sm" className="md:hidden" aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen(!open)}>
          {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </Button>
      </div>
      <div id="primary-nav" className={cn("flex-col gap-4 p-4 pt-0 md:flex", open ? "flex" : "hidden")}>
        <nav aria-label="Primary">
          <ul className="space-y-1">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-control px-3 py-2 text-sm font-medium",
                      active ? "bg-brand-tint text-brand-strong" : "text-ink-soft hover:bg-paper",
                    )}
                  >
                    <Icon size={18} aria-hidden /> {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t border-line pt-4 text-sm">
          <p className="truncate font-medium">{email}</p>
          <p className="text-ink-faint">{role === "admin" ? "Admin" : "Agent"}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={signOut}>
            <LogOut size={16} aria-hidden /> Sign out
          </Button>
        </div>
      </div>
    </aside>
  );
}
