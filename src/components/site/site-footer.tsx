import Link from "next/link";
import { NewsletterInlineForm } from "@/components/site/newsletter-inline-form";
import type { PublicSiteSettings } from "@/lib/site-settings";

const sections = [
  { href: "/about", label: "About us" },
  { href: "/campaigns", label: "Campaigns" },
  { href: "/news", label: "News" },
  { href: "/get-involved", label: "Get involved" },
  { href: "/issues", label: "Issues" },
];

const company = [
  { href: "/blog", label: "Blog archive" },
  { href: "/resources", label: "Resources" },
  { href: "/search", label: "Search" },
];

const legal = [
  { href: "/privacy", label: "Privacy & cookies" },
  { href: "/terms", label: "Terms of service" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter({ settings }: { settings: PublicSiteSettings }) {
  return (
    <footer className="relative overflow-hidden border-t border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]">
      <div className="pointer-events-none absolute -bottom-4 left-1/2 z-0 w-full max-w-[100rem] -translate-x-1/2 select-none text-center font-display text-[clamp(3.5rem,14vw,12rem)] font-bold leading-[0.85] tracking-tighter text-[var(--foreground)]/[0.06] dark:text-[var(--foreground)]/[0.08]">
        news &amp; insights
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="font-display text-lg font-semibold tracking-tight">{settings.organizationName}</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--muted-foreground)]">{settings.footerNote}</p>
            <p className="mt-6 text-sm">
              <span className="block text-xs font-semibold uppercase tracking-[0.15em] text-[var(--muted-foreground)]">Contact</span>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="mt-1 inline-block font-medium text-[var(--foreground)] underline-offset-4 hover:underline"
              >
                {settings.contactEmail}
              </a>
            </p>
            <div className="mt-6 flex flex-wrap gap-5 text-sm text-[var(--muted-foreground)]">
              {settings.social.twitter ? (
                <a href={settings.social.twitter} className="hover:text-[var(--foreground)]" rel="noopener noreferrer">
                  X
                </a>
              ) : null}
              {settings.social.facebook ? (
                <a href={settings.social.facebook} className="hover:text-[var(--foreground)]" rel="noopener noreferrer">
                  Facebook
                </a>
              ) : null}
              {settings.social.youtube ? (
                <a href={settings.social.youtube} className="hover:text-[var(--foreground)]" rel="noopener noreferrer">
                  YouTube
                </a>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">Sections</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {sections.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[var(--foreground)] hover:text-[var(--accent)]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {company.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[var(--foreground)] hover:text-[var(--accent)]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {legal.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[var(--foreground)] hover:text-[var(--accent)]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">Newsletter</h3>
            <p className="mt-3 text-sm text-[var(--muted-foreground)]">Short updates. Unsubscribe anytime.</p>
            <div className="mt-4 max-w-sm">
              <NewsletterInlineForm source="footer-magazine" />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-[var(--border)] pt-8 text-xs text-[var(--muted-foreground)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.organizationName}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/newsletter" className="hover:text-[var(--foreground)]">
              Newsletter
            </Link>
            <Link href={settings.donationUrl} className="hover:text-[var(--foreground)]">
              Donate
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
