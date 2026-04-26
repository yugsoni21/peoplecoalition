import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/utils";
import { IssueIcon } from "@/components/site/issue-icon";
import { Button } from "@/components/ui/button";
import { PostCard } from "@/components/blog/post-card";
import { publishedPostFilter } from "@/lib/published";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const issue = await prisma.issueTopic.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });
  if (!issue) return { title: "Issue not found" };
  return {
    title: `${issue.name} | Issues`,
    description: issue.description ?? undefined,
    alternates: { canonical: `${siteConfig.url}/issues/${slug}` },
  };
}

export default async function IssueDetailPage({ params }: Props) {
  const { slug } = await params;
  const issue = await prisma.issueTopic.findUnique({
    where: { slug },
  });
  if (!issue) notFound();

  const relatedPosts = await prisma.post.findMany({
    where: {
      ...publishedPostFilter(),
      categories: { some: { slug } },
    },
    include: { author: true, categories: true },
    orderBy: { publishedAt: "desc" },
    take: 6,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <Link href="/issues" className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
          ← Back to issues
        </Link>
        <div className="mt-4 inline-flex items-center gap-3 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-muted)] text-[var(--accent)]">
            <IssueIcon name={issue.icon} seed={issue.slug} />
          </span>
          <span className="text-sm font-medium uppercase tracking-wide text-[var(--muted-foreground)]">Issue</span>
        </div>
        <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{issue.name}</h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--muted-foreground)]">
          {issue.description || "No detailed description has been added yet for this issue."}
        </p>
        {issue.linkUrl ? (
          <Button asChild className="mt-7 rounded-md" variant="accent">
            <a href={issue.linkUrl}>Take action</a>
          </Button>
        ) : null}
      </div>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold tracking-tight">Related reading</h2>
        {relatedPosts.length === 0 ? (
          <p className="mt-4 text-[var(--muted-foreground)]">
            No posts have been categorized under this issue yet.
          </p>
        ) : (
          <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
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
        )}
      </section>
    </div>
  );
}
