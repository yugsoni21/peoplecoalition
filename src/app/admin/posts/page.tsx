import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { removePost } from "@/actions/admin-actions";
import { AdminDeleteForm } from "@/components/admin/admin-delete-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string; status?: string }> };

export default async function AdminPostsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const status = sp.status?.trim() ?? "";

  const posts = await prisma.post.findMany({
    where: {
      deletedAt: null,
      ...(status ? { status: status as "DRAFT" | "PUBLISHED" | "SCHEDULED" } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { excerpt: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { author: true },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Posts</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">Manage all articles from one clean index.</p>
        </div>
        <Button asChild variant="accent"><Link href="/admin/posts/new">Create post</Link></Button>
      </div>

      <form action="/admin/posts" method="get" className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search posts" className="h-10 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm" />
        <select name="status" defaultValue={status} className="h-10 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm">
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="SCHEDULED">Scheduled</option>
        </select>
        <Button type="submit" variant="outline">Filter</Button>
      </form>

      <Card>
        <CardHeader><CardTitle>All posts</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {posts.map((post) => (
            <div key={post.id} className="flex flex-col gap-3 rounded-xl border border-[var(--border)] p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium">{post.title}</p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">{post.author.name} · Updated {new Date(post.updatedAt).toLocaleString("en-CA")}</p>
                <div className="mt-2 flex gap-2">
                  <Badge variant={post.status === "PUBLISHED" ? "accent" : "outline"}>{post.status.toLowerCase()}</Badge>
                  {post.featured ? <Badge variant="accent">featured</Badge> : null}
                  {post.trending ? <Badge variant="outline">trending</Badge> : null}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm"><Link href={`/blog/${post.slug}`} target="_blank">Preview</Link></Button>
                <Button asChild variant="outline" size="sm"><Link href={`/admin/posts/${post.id}/edit`}>Edit</Link></Button>
                <AdminDeleteForm action={removePost} id={post.id} buttonClassName="text-red-600" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
