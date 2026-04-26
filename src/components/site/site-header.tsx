"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Lock, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CommandMenu } from "@/components/site/command-menu";
import { ThemeToggle, ThemeToggleCompact } from "@/components/site/theme-toggle";
import { cn } from "@/lib/utils";

/** All public routes shown in the main navbar (desktop + mobile menu). */
export const SITE_NAV_LINKS = [
  { href: "/about", label: "About us" },
  { href: "/campaigns", label: "Campaigns" },
  { href: "/news", label: "News" },
  { href: "/get-involved", label: "Get involved" },
  { href: "/issues", label: "Issues" },
  { href: "/blog", label: "Blog" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
  { href: "/search", label: "Search" },
  { href: "/newsletter", label: "Newsletter" },
] as const;

function navLinkClass(active: boolean) {
  return cn(
    "rounded-md px-1.5 py-1 text-sm font-semibold transition-colors md:text-[13px] lg:text-sm",
    active
      ? "text-[var(--accent)]"
      : "text-[var(--foreground)]/90 hover:text-[var(--accent)]",
  );
}

function isActivePath(pathname: string, href: string) {
  if (pathname === href) return true;
  if (href === "/") return false;
  return pathname.startsWith(`${href}/`);
}

export function SiteHeader({
  organizationName,
  donationUrl,
  contactEmail,
  social,
  showAdminLogin = true,
}: {
  organizationName: string;
  donationUrl: string;
  contactEmail: string;
  social: {
    twitter?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
    bluesky?: string;
  };
  /** False when an ADMIN session is present — hide the public login CTA. */
  showAdminLogin?: boolean;
}) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-md supports-[backdrop-filter]:bg-[var(--background)]/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top row: brand + utilities */}
        <div className="relative flex h-[3.5rem] items-center justify-between gap-3 sm:h-[3.75rem]">
          <Link href="/" className="group z-10 flex min-w-0 max-w-[min(100%,14rem)] flex-col justify-center sm:max-w-md">
            <span className="truncate font-display text-[15px] font-semibold leading-tight tracking-tight text-[var(--foreground)] sm:text-base">
              {organizationName}
            </span>
          </Link>

          <div className="z-10 flex shrink-0 items-center gap-1 sm:gap-2">
            <CommandMenu />
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <Button asChild variant="default" size="sm" className="hidden h-9 rounded-md px-3 text-xs font-semibold sm:inline-flex sm:h-10 sm:px-4 sm:text-sm">
              <Link href="/newsletter">Subscribe</Link>
            </Button>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-md md:hidden" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex w-[min(100vw-1rem,22rem)] flex-col gap-0 border-[var(--border)] bg-[var(--background)] p-0 sm:max-w-none">
                <SheetHeader className="border-b border-[var(--border)] px-4 py-4 text-left">
                  <SheetTitle className="font-display text-lg">Menu</SheetTitle>
                  <p className="text-xs font-normal text-[var(--muted-foreground)]">All pages</p>
                </SheetHeader>
                <div className="border-b border-[var(--border)] px-4 py-3">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
                    Appearance
                  </p>
                  <ThemeToggleCompact className="w-full max-w-[11rem]" />
                </div>
                <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3" aria-label="Mobile primary">
                  {SITE_NAV_LINKS.map((l) => (
                    <SheetClose key={l.href} asChild>
                      <Link
                        href={l.href}
                        className={cn(
                          "rounded-lg px-3 py-2.5 text-[15px] font-medium",
                          isActivePath(pathname, l.href)
                            ? "bg-[var(--muted)] text-[var(--foreground)]"
                            : "hover:bg-[var(--muted)]/80",
                        )}
                      >
                        {l.label}
                      </Link>
                    </SheetClose>
                  ))}
                  <SheetClose asChild>
                    <a
                      href={donationUrl}
                      className="rounded-lg px-3 py-2.5 text-[15px] font-semibold text-[var(--accent)] hover:bg-[var(--muted)]/80"
                      rel="noopener noreferrer"
                    >
                      Donate
                    </a>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link href="/newsletter" className="rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-[var(--muted)]/80">
                      Subscribe
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="rounded-lg px-3 py-2.5 text-[15px] text-[var(--muted-foreground)] hover:bg-[var(--muted)]/80"
                    >
                      Email us
                    </a>
                  </SheetClose>
                  {showAdminLogin ? (
                    <SheetClose asChild>
                      <Link
                        href="/admin/login"
                        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-[15px] font-medium text-[var(--foreground)] hover:bg-[var(--muted)]/80"
                      >
                        <Lock className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
                        Sign in
                      </Link>
                    </SheetClose>
                  ) : (
                    <SheetClose asChild>
                      <Link
                        href="/admin"
                        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-[15px] font-medium text-[var(--foreground)] hover:bg-[var(--muted)]/80"
                      >
                        <LayoutDashboard className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
                        Go to dashboard
                      </Link>
                    </SheetClose>
                  )}
                  {social.facebook || social.twitter ? (
                    <div className="border-t border-[var(--border)] p-3 text-xs text-[var(--muted-foreground)]">
                      <span className="font-medium text-[var(--foreground)]">Follow</span>
                      <div className="mt-2 flex flex-wrap gap-3">
                        {social.facebook ? (
                          <a href={social.facebook} className="hover:underline" rel="noopener noreferrer">
                            Facebook
                          </a>
                        ) : null}
                        {social.twitter ? (
                          <a href={social.twitter} className="hover:underline" rel="noopener noreferrer">
                            X
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Desktop / tablet: full link bar */}
        <nav
          className="hidden md:block border-t border-[var(--border)] py-2.5"
          aria-label="Primary navigation"
        >
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 lg:justify-start lg:gap-x-5">
            {SITE_NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={navLinkClass(isActivePath(pathname, l.href))}>
                {l.label}
              </Link>
            ))}
            <a href={donationUrl} className={navLinkClass(false)} rel="noopener noreferrer">
              Donate
            </a>
            {showAdminLogin ? (
              <Link href="/admin/login" className={navLinkClass(pathname.startsWith("/admin"))}>
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5 opacity-70" aria-hidden />
                  Sign in
                </span>
              </Link>
            ) : (
              <Link href="/admin" className={navLinkClass(pathname.startsWith("/admin"))}>
                <span className="inline-flex items-center gap-1">
                  <LayoutDashboard className="h-3.5 w-3.5 opacity-70" aria-hidden />
                  Go to dashboard
                </span>
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
