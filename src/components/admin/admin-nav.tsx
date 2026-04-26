"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Megaphone, Settings, SquarePen } from "lucide-react";
import { adminLogout } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/posts", "Posts", SquarePen],
  ["/admin/campaigns", "Campaigns", Megaphone],
  ["/admin/settings", "Settings", Settings],
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            Admin Studio
          </span>
          {links.map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition",
                pathname === href || pathname.startsWith(`${href}/`)
                  ? "bg-[var(--foreground)] text-[var(--background)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </Link>
          ))}
        </div>
        <form action={adminLogout}>
          <Button type="submit" variant="outline" size="sm" className="rounded-full">
            Logout
          </Button>
        </form>
      </div>
    </header>
  );
}
