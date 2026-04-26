import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { tiptapJsonToHtml } from "@/lib/tiptap-render";
import { siteConfig } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CampaignCard } from "@/components/campaigns/campaign-card";
import { PostCard } from "@/components/blog/post-card";
import { publishedPostFilter } from "@/lib/published";
import { plainTextFromTiptapJson } from "@/lib/reading-time";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await prisma.campaign.findFirst({
    where: { slug, deletedAt: null, status: { not: "ARCHIVED" } },
    select: { title: true, summary: true, heroImage: true },
  });
  if (!c) return { title: "Not found" };
  const url = `${siteConfig.url}/campaigns/${slug}`;
  return {
    title: c.title,
    description: c.summary.slice(0, 160),
    openGraph: {
      title: c.title,
      description: c.summary.slice(0, 160),
      url,
      images: c.heroImage ? [{ url: c.heroImage }] : undefined,
    },
    alternates: { canonical: url },
  };
}

export default async function CampaignDetailPage({ params }: Props) {
  const { slug } = await params;
  const campaign = await prisma.campaign.findFirst({
    where: { slug, deletedAt: null, status: { not: "ARCHIVED" } },
    include: {
      category: true,
      updates: { orderBy: { sortOrder: "asc" } },
      resources: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!campaign) notFound();

  const [relatedCampaigns, relatedPosts] = await Promise.all([
    prisma.campaign.findMany({
      where: {
        deletedAt: null,
        status: "ACTIVE",
        id: { not: campaign.id },
        ...(campaign.categoryId
          ? { categoryId: campaign.categoryId }
          : {}),
      },
      include: { category: true },
      take: 3,
    }),
    prisma.post.findMany({
      where: publishedPostFilter(),
      include: { author: true, categories: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
  ]);

  const html = tiptapJsonToHtml(campaign.description);
  const bodyText = plainTextFromTiptapJson(campaign.description).trim();
  const primaryHref =
    campaign.ctaLink ||
    campaign.petitionUrl ||
    campaign.externalAction ||
    "/newsletter";

  return (
    <article className="pb-20">
      <div className="relative h-[min(52vh,520px)] w-full overflow-hidden bg-[var(--muted)]">
        {campaign.heroImage ? (
          <Image
            src={campaign.heroImage}
            alt=""
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-12 text-white sm:px-6 lg:px-8">
          {campaign.category ? (
            <Badge variant="accent" className="mb-4">
              {campaign.category.name}
            </Badge>
          ) : null}
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            {campaign.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/90">
            {campaign.summary}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="accent" className="rounded-full">
              <a href={primaryHref}>{campaign.ctaText}</a>
            </Button>
            {campaign.petitionUrl && campaign.ctaLink ? (
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <a href={campaign.petitionUrl}>Sign the petition</a>
              </Button>
            ) : null}
          </div>
          {campaign.progressGoal != null && campaign.progressCurrent != null ? (
            <div className="mt-10 max-w-xl">
              <div className="flex justify-between text-sm text-white/90">
                <span>{campaign.progressLabel ?? "Progress"}</span>
                <span>
                  {campaign.progressCurrent.toLocaleString()} /{" "}
                  {campaign.progressGoal.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white"
                  style={{
                    width: `${Math.min(100, (campaign.progressCurrent / campaign.progressGoal) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />
        {!bodyText ? (
          <p className="mt-6 text-base text-[var(--muted-foreground)]">
            {campaign.summary}
          </p>
        ) : null}

        {campaign.updates.length > 0 ? (
          <section className="mt-16 border-t border-[var(--border)] pt-12">
            <h2 className="font-display text-2xl font-semibold">Updates</h2>
            <ol className="mt-6 space-y-6">
              {campaign.updates.map((u) => (
                <li key={u.id} className="border-l-2 border-[var(--accent)] pl-4">
                  <p className="font-medium">{u.title}</p>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                    {new Date(u.publishedAt).toLocaleDateString("en-CA")}
                  </p>
                  <p className="mt-2 text-[var(--muted-foreground)]">{u.body}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {campaign.resources.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-2xl font-semibold">Resources</h2>
            <ul className="mt-4 space-y-2">
              {campaign.resources.map((r) => (
                <li key={r.id}>
                  <a
                    href={r.url}
                    className="text-[var(--accent)] underline underline-offset-4"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {r.title}
                  </a>
                  {r.fileType ? (
                    <span className="ml-2 text-xs text-[var(--muted-foreground)]">
                      ({r.fileType})
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {campaign.signupEnabled ? (
          <div className="mt-12 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <h2 className="font-display text-xl font-semibold">Get campaign updates</h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              We’ll email you about milestones and ways to participate.
            </p>
            <Button asChild className="mt-4 rounded-full" variant="accent">
              <Link href={`/newsletter?source=campaign-${campaign.slug}`}>
                Subscribe
              </Link>
            </Button>
          </div>
        ) : null}
      </div>

      {relatedPosts.length > 0 ? (
        <section className="border-t border-[var(--border)] bg-[var(--muted)]/30 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-semibold">Related reading</h2>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {relatedPosts.map((p) => (
                <PostCard
                  key={p.id}
                  title={p.title}
                  slug={p.slug}
                  excerpt={p.excerpt}
                  coverImage={p.coverImage}
                  publishedAt={p.publishedAt}
                  readingTimeMin={p.readingTimeMin}
                  authorName={p.author.name}
                  categories={p.categories}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {relatedCampaigns.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold">Related campaigns</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {relatedCampaigns.map((c) => (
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
        </section>
      ) : null}
    </article>
  );
}
