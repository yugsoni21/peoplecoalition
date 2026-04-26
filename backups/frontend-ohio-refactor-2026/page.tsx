import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { publishedPostFilter, publicCampaignFilter } from "@/lib/published";
import { getHomepageContent } from "@/lib/homepage";
import { getPublicSiteSettings } from "@/lib/site-settings";
import { HomeHero } from "@/components/home/home-hero";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { CampaignCard } from "@/components/campaigns/campaign-card";
import { Button } from "@/components/ui/button";
import { IssueIcon } from "@/components/site/issue-icon";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [home, settings, campaigns, posts, issues, featuredPosts] =
    await Promise.all([
      getHomepageContent(),
      getPublicSiteSettings(),
      prisma.campaign.findMany({
        where: {
          ...publicCampaignFilter(),
          featured: true,
          status: "ACTIVE",
        },
        include: { category: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.post.findMany({
        where: publishedPostFilter(),
        include: { author: true, categories: true },
        orderBy: { publishedAt: "desc" },
        take: 8,
      }),
      prisma.issueTopic.findMany({
        where: { featured: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.post.findMany({
        where: { ...publishedPostFilter(), featured: true },
        include: { author: true, categories: true },
        orderBy: { publishedAt: "desc" },
        take: 2,
      }),
    ]);

  const topStory = featuredPosts[0] ?? posts[0];
  const secondStory = featuredPosts[1] ?? posts[1];
  const latest = posts.filter((p) => p.id !== topStory?.id).slice(0, 3);

  return (
    <>
      <HomeHero hero={home.hero} imageUrl={home.movement.image} />

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <article className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] shadow-sm lg:col-span-8">
            {topStory?.coverImage ? (
              <div className="relative aspect-[16/9]">
                <Image src={topStory.coverImage} alt="" fill className="object-cover" sizes="(max-width:1024px) 100vw, 66vw" />
              </div>
            ) : null}
            {topStory ? (
              <div className="p-7">
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Featured analysis</p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                  <Link href={`/blog/${topStory.slug}`} className="hover:text-[var(--accent)]">{topStory.title}</Link>
                </h2>
                <p className="mt-3 text-[var(--muted-foreground)]">{topStory.excerpt}</p>
                <div className="mt-4 text-sm text-[var(--muted-foreground)]">{topStory.author.name} · {topStory.readingTimeMin} min read</div>
              </div>
            ) : null}
          </article>

          <div className="grid gap-6 lg:col-span-4">
            {secondStory ? (
              <article className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
                {secondStory.coverImage ? (
                  <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-xl">
                    <Image src={secondStory.coverImage} alt="" fill className="object-cover" sizes="(max-width:1024px) 100vw, 33vw" />
                  </div>
                ) : null}
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Editor’s pick</p>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-tight">
                  <Link href={`/blog/${secondStory.slug}`} className="hover:text-[var(--accent)]">{secondStory.title}</Link>
                </h3>
              </article>
            ) : null}

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Latest stories</p>
              <div className="mt-4 space-y-3">
                {latest.map((post) => (
                  <Link key={post.id} href={`/blog/${post.slug}`} className="block rounded-xl border border-[var(--border)] px-3 py-2 hover:bg-[var(--muted)]/40">
                    <p className="line-clamp-2 font-medium">{post.title}</p>
                  </Link>
                ))}
              </div>
              <Button asChild variant="outline" className="mt-5 w-full rounded-full">
                <Link href="/blog">View all stories</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--muted)]/40 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--muted-foreground)]">Campaigns</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">Where people power meets policy change</h2>
            </div>
            <Button asChild variant="outline" className="rounded-full"><Link href="/campaigns">All campaigns</Link></Button>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((c) => (
              <CampaignCard key={c.id} title={c.title} slug={c.slug} summary={c.summary} heroImage={c.heroImage} categoryName={c.category?.name ?? null} ctaText={c.ctaText} featured={c.featured} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Issue briefs and priorities</h2>
            <p className="mt-4 text-[var(--muted-foreground)]">From housing and affordability to democratic reform, each issue area connects analysis with concrete action.</p>
            <Button asChild variant="accent" className="mt-6 rounded-full"><Link href="/issues">Explore issues</Link></Button>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {issues.map((issue) => (
              <li key={issue.id}>
                <Link href={issue.linkUrl ?? `/blog?category=${issue.slug}`} className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--accent-muted)] hover:shadow-md">
                  <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-muted)] text-[var(--accent)]"><IssueIcon name={issue.icon} /></span>
                  <div>
                    <p className="font-medium">{issue.name}</p>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">{issue.description}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-8 lg:grid-cols-[1.2fr_1fr] lg:p-10">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight">{home.movement.title}</h2>
            <p className="mt-4 text-lg leading-relaxed text-[var(--muted-foreground)]">{home.movement.body}</p>
            <blockquote className="mt-8 border-l-4 border-[var(--accent)] pl-4 text-[var(--muted-foreground)]">“{home.quote.text}”<footer className="mt-2 text-sm">— {home.quote.attribution}</footer></blockquote>
          </div>
          <div className="grid gap-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image src={home.movement.image} alt="" fill className="object-cover" sizes="(max-width:1024px) 100vw, 33vw" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Campaigns", settings.stats.campaigns],
                ["Communities", settings.stats.communities],
                ["Articles", settings.stats.articles],
                ["Voices", settings.stats.voices],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-center">
                  <p className="font-display text-2xl font-semibold text-[var(--accent)]">{typeof value === "number" ? value.toLocaleString() : value}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <NewsletterSection />

      <section className="relative overflow-hidden py-24">
        <div className="absolute inset-0 bg-[var(--accent)] opacity-[0.94]" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-4 text-center text-white sm:px-6 lg:px-8">
          <h2 className="font-display text-4xl font-semibold tracking-tight">Fund independent advocacy that delivers results</h2>
          <p className="mt-4 text-lg text-white/90">Support community-led research, campaigns, and storytelling for a fairer Canada.</p>
          <Button asChild size="lg" variant="secondary" className="mt-8 rounded-full bg-white text-[var(--foreground)] hover:bg-white/90">
            <Link href={settings.donationUrl}>Donate now</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
