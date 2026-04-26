import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { publishedPostFilter } from "@/lib/published";
import { PostCard } from "@/components/blog/post-card";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();
  const posts = await prisma.post.findMany({ where: { ...publishedPostFilter(), categories: { some: { slug } } }, include: { author: true, categories: true }, orderBy: { publishedAt: "desc" } });

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Category: {category.name}</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => <PostCard key={p.id} title={p.title} slug={p.slug} excerpt={p.excerpt} coverImage={p.coverImage} publishedAt={p.publishedAt} readingTimeMin={p.readingTimeMin} authorName={p.author.name} categories={p.categories} />)}
      </div>
    </div>
  );
}
