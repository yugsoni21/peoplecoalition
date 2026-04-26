"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CommandMenu } from "@/components/site/command-menu";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/campaigns", label: "Campaigns" },
  { href: "/blog", label: "Blog" },
  { href: "/issues", label: "Issues" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  organizationName,
  donationUrl,
}: {
  organizationName: string;
  donationUrl: string;
}) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)]/80 bg-[var(--background)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-bold text-white">
            PC
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-[var(--foreground)] group-hover:opacity-80">
            {organizationName}
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Primary"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-full px-3 py-2 text-sm font-medium transition-colors",
                pathname === l.href || pathname.startsWith(l.href + "/")
                  ? "bg-[var(--muted)] text-[var(--foreground)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <CommandMenu />
          <ThemeToggle />
          <Button
            asChild
            variant="outline"
            size="sm"
            className="hidden rounded-full sm:inline-flex"
          >
            <Link href="/newsletter">Stay updated</Link>
          </Button>
          <Button asChild variant="accent" size="sm" className="rounded-full">
            <Link href={donationUrl}>Donate</Link>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full md:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent className="flex flex-col gap-6">
              <SheetHeader>
                <p className="font-display text-lg font-semibold">Menu</p>
              </SheetHeader>
              <nav className="flex flex-col gap-1" aria-label="Mobile primary">
                {links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="rounded-xl px-3 py-3 text-base font-medium hover:bg-[var(--muted)]"
                  >
                    {l.label}
                  </Link>
                ))}
                <Link
                  href="/newsletter"
                  className="rounded-xl px-3 py-3 text-base font-medium hover:bg-[var(--muted)]"
                >
                  Newsletter
                </Link>
                <Link
                  href={donationUrl}
                  className="rounded-xl px-3 py-3 text-base font-medium text-[var(--accent)]"
                >
                  Donate
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
