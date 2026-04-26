import Link from "next/link";
import { NewsletterInlineForm } from "@/components/site/newsletter-inline-form";
import type { PublicSiteSettings } from "@/lib/site-settings";

const nav = [
  { href: "/about", label: "About" },
  { href: "/campaigns", label: "Campaigns" },
  { href: "/blog", label: "Blog" },
  { href: "/issues", label: "Issues" },
  { href: "/resources", label: "Resources" },
  { href: "/events", label: "Events" },
  { href: "/team", label: "Team" },
  { href: "/contact", label: "Contact" },
  { href: "/newsletter", label: "Newsletter" },
  { href: "/donate", label: "Donate" },
];

export function SiteFooter({ settings }: { settings: PublicSiteSettings }) {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--card)]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-display text-xl font-semibold tracking-tight">
              {settings.organizationName}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--muted-foreground)]">
              {settings.footerNote}
            </p>
            <p className="mt-4 text-sm text-[var(--muted-foreground)]">
              <a
                href={`mailto:${settings.contactEmail}`}
                className="underline underline-offset-4 hover:text-[var(--foreground)]"
              >
                {settings.contactEmail}
              </a>
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              {settings.social.twitter && (
                <a
                  href={settings.social.twitter}
                  className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  rel="noopener noreferrer"
                >
                  X / Twitter
                </a>
              )}
              {settings.social.facebook && (
                <a
                  href={settings.social.facebook}
                  className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  rel="noopener noreferrer"
                >
                  Facebook
                </a>
              )}
              {settings.social.youtube && (
                <a
                  href={settings.social.youtube}
                  className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  rel="noopener noreferrer"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm font-medium">Explore</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[var(--muted-foreground)]">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-[var(--foreground)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3">
            <p className="text-sm font-medium">Stay updated</p>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Short briefings—no spam.
            </p>
            <div className="mt-4">
              <NewsletterInlineForm />
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-[var(--border)] pt-8 text-xs text-[var(--muted-foreground)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.organizationName}. All
            rights reserved.
          </p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-[var(--foreground)]">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[var(--foreground)]">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
