import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { publishedPostFilter } from "@/lib/published";
import { tiptapJsonToHtml } from "@/lib/tiptap-render";
import { siteConfig } from "@/lib/utils";
import { format } from "date-fns";
import { plainTextFromTiptapJson } from "@/lib/reading-time";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReadingProgressBar } from "@/components/blog/reading-progress";
import { ArticleToc } from "@/components/blog/article-toc";
import { SocialShare } from "@/components/blog/social-share";
import { PostCard } from "@/components/blog/post-card";
import { NewsletterSection } from "@/components/home/newsletter-section";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: { slug, ...publishedPostFilter() },
    select: {
      title: true,
      subtitle: true,
      excerpt: true,
      seoTitle: true,
      seoDescription: true,
      coverImage: true,
    },
  });
  if (!post) return { title: "Not found" };
  const title = post.seoTitle ?? post.title;
  const description =
    post.seoDescription ?? post.excerpt ?? post.subtitle ?? undefined;
  const url = `${siteConfig.url}/blog/${slug}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      type: "article",
      images: post.coverImage ? [{ url: post.coverImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
    alternates: { canonical: url },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: { slug, ...publishedPostFilter() },
    include: { author: true, categories: true, tags: true },
  });
  if (!post) notFound();

  const categoryIds = post.categories.map((c) => c.id);
  const related = await prisma.post.findMany({
    where: {
      ...publishedPostFilter(),
      id: { not: post.id },
      categories: { some: { id: { in: categoryIds } } },
    },
    include: { author: true, categories: true },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });

  const html = tiptapJsonToHtml(post.content);
  const bodyText = plainTextFromTiptapJson(post.content).trim();
  const fallbackBody = post.excerpt?.trim() || post.subtitle?.trim() || "";
  const headings = extractH2Headings(html);
  const htmlWithHeadingIds = addHeadingIds(html, headings);
  const url = `${siteConfig.url}/blog/${post.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.coverImage ?? undefined,
    datePublished: post.publishedAt?.toISOString(),
    author: {
      "@type": "Person",
      name: post.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntityOfPage: url,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ReadingProgressBar />
      <article className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10">
          <Button asChild variant="ghost" size="sm" className="-ml-2 rounded-full">
            <Link href="/blog">← Back to blog</Link>
          </Button>
        </div>
        <header className="max-w-3xl">
          <div className="flex flex-wrap gap-2">
            {post.categories.map((c) => (
              <Link key={c.id} href={`/categories/${c.slug}`}>
                <Badge variant="accent">{c.name}</Badge>
              </Link>
            ))}
            {post.tags.map((t) => (
              <Link key={t.id} href={`/tags/${t.slug}`}>
                <Badge variant="outline">{t.name}</Badge>
              </Link>
            ))}
          </div>
          <h1 className="mt-6 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {post.title}
          </h1>
          {post.subtitle ? (
            <p className="mt-4 text-xl text-[var(--muted-foreground)]">
              {post.subtitle}
            </p>
          ) : null}
          {post.excerpt ? (
            <p className={post.subtitle ? "mt-3 text-base text-[var(--muted-foreground)]" : "mt-4 text-xl text-[var(--muted-foreground)]"}>
              {post.excerpt}
            </p>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3 text-sm text-[var(--muted-foreground)]">
            <span>{post.author.name}</span>
            <span aria-hidden>·</span>
            {post.publishedAt ? (
              <time dateTime={post.publishedAt.toISOString()}>
                {format(post.publishedAt, "MMMM d, yyyy")}
              </time>
            ) : null}
            <span aria-hidden>·</span>
            <span>{post.readingTimeMin} min read</span>
          </div>
        </header>

        {post.coverImage ? (
          <div className="relative mt-12 aspect-[21/9] overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--muted)]">
            <Image
              src={post.coverImage}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width:1200px) 100vw, 1152px"
              priority
            />
          </div>
        ) : null}

        <div className="mt-12 space-y-10 lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start lg:gap-12 lg:space-y-0">
          <div className="lg:hidden">
            <ArticleToc items={headings} />
          </div>
          <div className="max-w-3xl min-w-0">
            <div
              id="article-body"
              className="article-body"
              dangerouslySetInnerHTML={{ __html: htmlWithHeadingIds }}
            />
            {!bodyText && fallbackBody ? (
              <p className="mt-6 text-base text-[var(--muted-foreground)]">
                {fallbackBody}
              </p>
            ) : null}
          </div>
          <aside className="hidden lg:block">
            <ArticleToc items={headings} />
          </aside>
        </div>

        <div className="mt-16 max-w-3xl border-t border-[var(--border)] pt-10">
          <p className="text-sm font-medium text-[var(--muted-foreground)]">
            Share
          </p>
          <div className="mt-3">
            <SocialShare url={url} title={post.title} />
          </div>
        </div>

        {related.length > 0 ? (
          <section className="mt-20 border-t border-[var(--border)] pt-16">
            <h2 className="font-display text-2xl font-semibold">Related posts</h2>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {related.map((p) => (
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
          </section>
        ) : null}
      </article>
      <NewsletterSection />
    </>
  );
}

function extractH2Headings(html: string): { id: string; text: string }[] {
  const matches = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)];
  return matches.map((m, index) => {
    const raw = m[1] ?? `Section ${index + 1}`;
    const text = raw.replace(/<[^>]+>/g, "").trim() || `Section ${index + 1}`;
    const id =
      text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || `section-${index + 1}`;
    return { id, text };
  });
}

function addHeadingIds(
  html: string,
  headings: { id: string; text: string }[],
): string {
  let i = 0;
  return html.replace(/<h2>/g, () => {
    const id = headings[i]?.id ?? `section-${i + 1}`;
    i += 1;
    return `<h2 id="${id}">`;
  });
}
