import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PostForm } from "@/components/admin/post-form";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ id: string }> };

export default async function AdminPostEditPage({ params }: Props) {
  const { id } = await params;
  const [post, postCategories] = await Promise.all([
    prisma.post.findFirst({ where: { id, deletedAt: null }, include: { categories: true, tags: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!post) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Edit Post</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">Update content, metadata, and media.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline"><Link href={`/blog/${post.slug}`} target="_blank">Preview</Link></Button>
          <Button asChild variant="outline"><Link href="/admin/posts">Back to posts</Link></Button>
        </div>
      </div>
      <PostForm post={post as never} postCategories={postCategories} />
    </div>
  );
}
