"use client";

import { usePathname } from "next/navigation";
import { AdminNavContent } from "@/components/admin/admin-nav-content";

export function AdminSidebar() {
  const pathname = usePathname();
  if (pathname === "/admin/login") return null;

  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--border)] bg-[var(--card)] shadow-[4px_0_32px_-12px_rgba(15,23,42,0.15)] md:flex"
      aria-label="Admin navigation"
    >
      <div className="flex h-full flex-col overflow-y-auto overscroll-contain p-4">
        <AdminNavContent />
      </div>
    </aside>
  );
}
