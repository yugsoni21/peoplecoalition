"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminNavContent } from "@/components/admin/admin-nav-content";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { siteConfig } from "@/lib/utils";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLogin = pathname === "/admin/login";

  if (isLogin) {
    return (
      <div className="admin-console relative min-h-screen overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage: `radial-gradient(ellipse 80% 50% at 50% -20%, rgb(99 102 241 / 0.18), transparent),
              radial-gradient(ellipse 60% 40% at 100% 100%, rgb(14 165 233 / 0.12), transparent)`,
          }}
        />
        <div className="relative mx-auto w-full max-w-md px-4 py-16 sm:px-6">{children}</div>
      </div>
    );
  }

  return (
    <div className="admin-console min-h-screen">
      <AdminSidebar />

      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--card)] px-4 shadow-sm md:hidden">
        <Link href="/admin" className="font-display text-lg font-semibold tracking-tight text-[var(--foreground)]">
          {siteConfig.shortName}
        </Link>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="shrink-0 border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-[min(100vw-2rem,18rem)] max-w-none border-slate-200 bg-white p-0 text-slate-900 sm:max-w-none"
          >
            <div className="flex h-full flex-col overflow-y-auto border-r border-[var(--border)] p-4">
              <AdminNavContent onNavigate={() => setMobileOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <main className="min-h-screen pt-14 md:pl-64 md:pt-0">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
