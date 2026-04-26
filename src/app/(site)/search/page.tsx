import { prisma } from "@/lib/prisma";
import { publishedPostFilter } from "@/lib/published";
import Link from "next/link";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string }> };

export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const [posts, campaigns] = query
    ? await Promise.all([
        prisma.post.findMany({ where: { ...publishedPostFilter(), OR: [{ title: { contains: query, mode: "insensitive" } }, { excerpt: { contains: query, mode: "insensitive" } }] }, select: { id: true, title: true, slug: true, excerpt: true } }),
        prisma.campaign.findMany({ where: { deletedAt: null, status: { not: "ARCHIVED" }, OR: [{ title: { contains: query, mode: "insensitive" } }, { summary: { contains: query, mode: "insensitive" } }] }, select: { id: true, title: true, slug: true, summary: true } }),
      ])
    : [[], []];

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Search</h1>
      <form className="mt-6" action="/search" method="get">
        <input name="q" defaultValue={q} placeholder="Search posts and campaigns..." className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm" />
      </form>
      {query ? <p className="mt-4 text-sm text-[var(--muted-foreground)]">Results for “{query}”</p> : null}
      <div className="mt-8 space-y-8">
        <section>
          <h2 className="font-display text-2xl font-semibold">Posts</h2>
          <ul className="mt-3 space-y-3">{posts.map((p) => <li key={p.id}><Link href={`/blog/${p.slug}`} className="font-medium hover:text-[var(--accent)]">{p.title}</Link></li>)}</ul>
        </section>
        <section>
          <h2 className="font-display text-2xl font-semibold">Campaigns</h2>
          <ul className="mt-3 space-y-3">{campaigns.map((c) => <li key={c.id}><Link href={`/campaigns/${c.slug}`} className="font-medium hover:text-[var(--accent)]">{c.title}</Link></li>)}</ul>
        </section>
      </div>
    </div>
  );
}
