import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublicSiteSettings } from "@/lib/site-settings";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const cards = [
  {
    href: "/campaigns",
    title: "Join a campaign",
    body: "Add your voice to live organizing work and help move policy.",
  },
  {
    href: "/issues",
    title: "Explore issues",
    body: "See priority focus areas and how to plug in where it matters.",
  },
  {
    href: "/newsletter",
    title: "Subscribe",
    body: "Weekly updates in your inbox. Unsubscribe anytime.",
  },
  {
    href: "/contact",
    title: "Contact us",
    body: "Partnerships, media, or ideas for collaboration.",
  },
  {
    href: "/resources",
    title: "Resources",
    body: "Toolkits, briefs, and downloads for community action.",
  },
] as const;

export default async function GetInvolvedPage() {
  const settings = await getPublicSiteSettings();

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--muted-foreground)]">Get involved</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">Take action with us</h1>
        <p className="mt-4 text-lg text-[var(--muted-foreground)]">
          Whether you have five minutes or five hours, there is a way to contribute to fairer, more accountable public
          life.
        </p>
      </header>

      <div className="mt-14 grid gap-6 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 transition-shadow hover:shadow-md"
          >
            <h2 className="font-display text-xl font-semibold tracking-tight group-hover:text-[var(--accent)]">{c.title}</h2>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[var(--muted-foreground)]">{c.body}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)]">
              Learn more
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        ))}
      </div>

      <section className="mt-16 rounded-2xl border border-[var(--border)] bg-[var(--lime)] p-8 md:p-10 dark:bg-[var(--lime)]">
        <h2 className="font-display text-2xl font-semibold tracking-tight">Fund the work</h2>
        <p className="mt-3 max-w-2xl text-[var(--foreground)]/85">
          Donations keep our news and campaigns accessible to everyone. Thank you for chipping in.
        </p>
        <Button asChild className="mt-6 rounded-md border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] hover:opacity-90">
          <Link href={settings.donationUrl}>Donate</Link>
        </Button>
      </section>
    </div>
  );
}
