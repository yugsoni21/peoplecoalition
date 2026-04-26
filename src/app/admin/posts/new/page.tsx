import { prisma } from "@/lib/prisma";
import { PostForm } from "@/components/admin/post-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminPostNewPage() {
  const postCategories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Create Post</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">Write and publish a new article.</p>
        </div>
        <Button asChild variant="outline"><Link href="/admin/posts">Back to posts</Link></Button>
      </div>
      <PostForm postCategories={postCategories} />
    </div>
  );
}
