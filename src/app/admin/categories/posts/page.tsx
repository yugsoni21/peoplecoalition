import Link from "next/link";
import { PostCategoryPanel } from "@/components/admin/taxonomy-panels";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminPostCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          posts: { where: { deletedAt: null } },
        },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Post categories</h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
            Blog and issue taxonomy. Create, edit, or remove categories; posts stay consistent because links are
            cleared before delete. Slugs appear on public URLs under{" "}
            <code className="rounded bg-[var(--muted)] px-1 text-xs">/categories/…</code>.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full shrink-0">
          <Link href="/admin/categories">Categories overview</Link>
        </Button>
      </div>
      <PostCategoryPanel categories={categories} showHeading={false} />
    </div>
  );
}
