"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  CircleHelp,
  FolderOpen,
  LayoutDashboard,
  Megaphone,
  LibraryBig,
  Settings,
  SquarePen,
  Users,
  Plus,
  ExternalLink,
} from "lucide-react";
import { adminLogout } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { cn, siteConfig } from "@/lib/utils";

const primaryNav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true as const },
  { href: "/admin/posts", label: "Posts", icon: SquarePen, end: false as const },
  { href: "/admin/campaigns", label: "Campaigns", icon: Megaphone, end: false as const },
  { href: "/admin/issues", label: "Issues", icon: CircleHelp, end: false as const },
  { href: "/admin/resources", label: "Resources", icon: LibraryBig, end: false as const },
] as const;

type CategoryNavItem = { href: string; label: string; end?: boolean };

const categoryChildren: CategoryNavItem[] = [
  { href: "/admin/categories", label: "Overview", end: true },
  { href: "/admin/categories/posts", label: "Post categories" },
  { href: "/admin/categories/campaigns", label: "Campaign categories" },
  { href: "/admin/categories/tags", label: "Tags" },
];

function isCategoryChildActive(pathname: string, href: string, end?: boolean) {
  if (end) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navLinkClass(active: boolean) {
  return cn(
    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    active
      ? "bg-indigo-50 text-indigo-900 shadow-sm ring-1 ring-indigo-100"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  );
}

function CategoriesNavGroup({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const inCategories = pathname.startsWith("/admin/categories");
  const [open, setOpen] = useState(true);

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors",
          inCategories
            ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        )}
      >
        <span className="flex items-center gap-2.5">
          <FolderOpen className="h-4 w-4 shrink-0 opacity-90" />
          Categories
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 opacity-80 transition-transform", open ? "rotate-180" : "")} />
      </button>
      {open ? (
        <div className="ml-2 space-y-0.5 border-l-2 border-slate-200 pl-3">
          {categoryChildren.map(({ href, label, end }) => {
            const active = isCategoryChildActive(pathname, href, end);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => onNavigate?.()}
                className={cn(
                  "block rounded-md px-3 py-1.5 text-sm transition-colors",
                  active ? "font-semibold text-indigo-700" : "text-slate-500 hover:text-slate-900",
                )}
              >
                {label}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

const footerNav = [
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

export function AdminNavContent({ onNavigate }: { onNavigate?: () => void } = {}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-full flex-col">
      <div className="rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 p-4 text-white shadow-md shadow-indigo-500/20">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-100">Console</p>
        <p className="mt-1.5 font-display text-lg font-semibold tracking-tight">{siteConfig.shortName}</p>
        <p className="mt-0.5 text-xs text-indigo-100/90">Content & campaigns</p>
      </div>

      <div className="mt-5 grid gap-2">
        <Button
          asChild
          className="h-10 justify-start rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 font-semibold text-white shadow-md shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500"
        >
          <Link href="/admin/posts/new" onClick={() => onNavigate?.()}>
            <Plus className="h-4 w-4" /> New post
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-10 justify-start rounded-lg border-slate-300 bg-white font-medium text-slate-700 hover:bg-slate-50"
        >
          <Link href="/admin/campaigns/new" onClick={() => onNavigate?.()}>
            <Plus className="h-4 w-4" /> New campaign
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-10 justify-start rounded-lg border-slate-300 bg-white font-medium text-slate-700 hover:bg-slate-50"
        >
          <Link href="/admin/categories/posts#add-post-category" onClick={() => onNavigate?.()}>
            <Plus className="h-4 w-4" /> Post category
          </Link>
        </Button>
      </div>

      <nav className="mt-6 flex-1 space-y-0.5" aria-label="Admin">
        {primaryNav.map((item) => {
          const active =
            item.end === true ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => onNavigate?.()}
              className={navLinkClass(active)}
            >
              <Icon className="h-4 w-4 shrink-0 opacity-90" />
              {item.label}
            </Link>
          );
        })}
        <CategoriesNavGroup onNavigate={onNavigate} />
        {footerNav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => onNavigate?.()}
              className={navLinkClass(active)}
            >
              <Icon className="h-4 w-4 shrink-0 opacity-90" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 space-y-2 border-t border-slate-200 pt-5">
        <Button
          asChild
          variant="ghost"
          className="w-full justify-start rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Link href="/" target="_blank" rel="noopener noreferrer" onClick={() => onNavigate?.()}>
            <ExternalLink className="h-4 w-4" /> View site
          </Link>
        </Button>
        <form action={adminLogout}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            Log out
          </Button>
        </form>
        <p className="px-1 text-[11px] leading-relaxed text-slate-400">Signed in as administrator</p>
      </div>
    </div>
  );
}
