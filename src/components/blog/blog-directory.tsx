import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { publishedPostFilter } from "@/lib/published";
import { PostCard } from "@/components/blog/post-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type SearchParams = { category?: string; tag?: string; q?: string; view?: string };

export async function BlogDirectory({
  searchParams,
  basePath,
  eyebrow,
  title,
  description,
}: {
  searchParams: Promise<SearchParams>;
  basePath: "/blog" | "/news";
  eyebrow: string;
  title: string;
  description: string;
}) {
  const sp = await searchParams;
  const categorySlug = sp.category;
  const tagSlug = sp.tag;
  const q = sp.q?.trim();
  const view = sp.view === "list" ? "list" : "grid";

  const [categories, tags, posts] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
    prisma.post.findMany({
      where: {
        ...publishedPostFilter(),
        ...(categorySlug ? { categories: { some: { slug: categorySlug } } } : {}),
        ...(tagSlug ? { tags: { some: { slug: tagSlug } } } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { excerpt: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { author: true, categories: true, tags: true },
      orderBy: { publishedAt: "desc" },
      take: 48,
    }),
  ]);

  const featured = posts.filter((p) => p.featured).slice(0, 1)[0];
  const list = featured ? posts.filter((p) => p.id !== featured.id) : posts;

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--muted-foreground)]">{eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-4 text-lg text-[var(--muted-foreground)]">{description}</p>
      </header>

      <form
        className="mt-10 flex flex-col gap-4 border-b border-[var(--border)] pb-10 md:flex-row md:items-end"
        action={basePath}
        method="get"
      >
        <div className="flex-1">
          <label htmlFor="q" className="sr-only">
            Search
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Search articles…"
            className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="hidden" name="view" value={view} />
          <Button type="submit" variant="accent" className="rounded-full">
            Search
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href={basePath}>Reset</Link>
          </Button>
        </div>
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-[var(--muted-foreground)]">Categories:</span>
          {categories.map((c) => (
            <Link key={c.id} href={`/categories/${c.slug}`}>
              <Badge variant={categorySlug === c.slug ? "accent" : "outline"} className="cursor-pointer">
                {c.name}
              </Badge>
            </Link>
          ))}
        </div>
        <div className="flex gap-2">
          <Button asChild variant={view === "grid" ? "secondary" : "ghost"} size="sm" className="rounded-full">
            <Link href={{ pathname: basePath, query: { ...sp, view: "grid" } }}>Grid</Link>
          </Button>
          <Button asChild variant={view === "list" ? "secondary" : "ghost"} size="sm" className="rounded-full">
            <Link href={{ pathname: basePath, query: { ...sp, view: "list" } }}>List</Link>
          </Button>
        </div>
      </div>

      {featured ? (
        <section className="mt-12">
          <p className="text-sm font-medium text-[var(--muted-foreground)]">Featured</p>
          <div className="mt-4 max-w-3xl">
            <PostCard
              title={featured.title}
              slug={featured.slug}
              excerpt={featured.excerpt}
              coverImage={featured.coverImage}
              publishedAt={featured.publishedAt}
              readingTimeMin={featured.readingTimeMin}
              authorName={featured.author.name}
              categories={featured.categories}
              featured
            />
          </div>
        </section>
      ) : null}

      <section className="mt-16">
        <h2 className="font-display text-2xl font-semibold">Latest</h2>
        {view === "grid" ? (
          <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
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
        ) : (
          <ul className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {list.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/blog/${p.slug}`}
                  className="flex flex-col gap-2 py-6 hover:bg-[var(--muted)]/40 sm:flex-row sm:items-center sm:justify-between sm:px-2"
                >
                  <div>
                    <p className="font-display text-lg font-semibold">{p.title}</p>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                      {p.author.name}, {p.readingTimeMin} min
                    </p>
                  </div>
                  <span className="text-sm text-[var(--muted-foreground)]">
                    {p.publishedAt ? new Date(p.publishedAt).toLocaleDateString("en-CA") : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {list.length === 0 ? <p className="mt-8 text-[var(--muted-foreground)]">No articles match your filters.</p> : null}
      </section>

      <section className="mt-16">
        <h2 className="font-display text-xl font-semibold">Browse tags</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {tags.map((t) => (
            <Link key={t.id} href={`/tags/${t.slug}`}>
              <Badge variant={tagSlug === t.slug ? "accent" : "outline"}>{t.name}</Badge>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
