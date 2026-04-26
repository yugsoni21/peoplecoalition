import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { publicCampaignFilter } from "@/lib/published";
import { CampaignCard } from "@/components/campaigns/campaign-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{
    status?: string;
    category?: string;
    q?: string;
  }>;
};

export default async function CampaignsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const status = sp.status as "ACTIVE" | "COMPLETED" | "ARCHIVED" | undefined;
  const categorySlug = sp.category;
  const q = sp.q?.trim();

  const [categories, campaigns] = await Promise.all([
    prisma.campaignCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.campaign.findMany({
      where: {
        ...publicCampaignFilter(),
        ...(status ? { status } : {}),
        ...(categorySlug
          ? { category: { slug: categorySlug } }
          : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { summary: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { category: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const featured = campaigns.filter((c) => c.featured && c.status === "ACTIVE");
  const rest = campaigns.filter((c) => !featured.includes(c));

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
          Campaigns
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">
          Collective action that moves policy
        </h1>
        <p className="mt-4 text-lg text-[var(--muted-foreground)]">
          Join a campaign, add your voice, and help shape the public conversation.
        </p>
      </header>

      <form className="mt-10 flex flex-col gap-4 md:flex-row md:items-end" method="get">
        <div className="flex-1">
          <label htmlFor="q" className="sr-only">
            Search campaigns
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Search campaigns…"
            className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
        <Button type="submit" variant="accent" className="rounded-full">
          Search
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/campaigns">Reset</Link>
        </Button>
      </form>

      <div className="mt-8 flex flex-wrap gap-2">
        <span className="text-sm text-[var(--muted-foreground)]">Status:</span>
        {(
          [
            ["All", ""],
            ["Active", "ACTIVE"],
            ["Completed", "COMPLETED"],
          ] as const
        ).map(([label, val]) => (
          <Link
            key={label}
            href={{
              pathname: "/campaigns",
              query: { ...sp, status: val || undefined },
            }}
          >
            <Badge variant={status === val || (!status && !val) ? "accent" : "outline"}>
              {label}
            </Badge>
          </Link>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="text-sm text-[var(--muted-foreground)]">Category:</span>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={{
              pathname: "/campaigns",
              query: { ...sp, category: c.slug },
            }}
          >
            <Badge
              variant={categorySlug === c.slug ? "accent" : "outline"}
            >
              {c.name}
            </Badge>
          </Link>
        ))}
        <Link href="/campaigns">
          <Badge variant="outline">Clear category</Badge>
        </Link>
      </div>

      {featured.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-semibold">Featured</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((c) => (
              <CampaignCard
                key={c.id}
                title={c.title}
                slug={c.slug}
                summary={c.summary}
                heroImage={c.heroImage}
                categoryName={c.category?.name ?? null}
                ctaText={c.ctaText}
                featured
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-16">
        <h2 className="font-display text-2xl font-semibold">All campaigns</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((c) => (
            <CampaignCard
              key={c.id}
              title={c.title}
              slug={c.slug}
              summary={c.summary}
              heroImage={c.heroImage}
              categoryName={c.category?.name ?? null}
              ctaText={c.ctaText}
            />
          ))}
        </div>
        {campaigns.length === 0 ? (
          <p className="mt-8 text-[var(--muted-foreground)]">
            No campaigns match your filters.
          </p>
        ) : null}
      </section>
    </div>
  );
}
