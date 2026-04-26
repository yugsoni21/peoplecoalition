import Link from "next/link";
import { TagPanel } from "@/components/admin/taxonomy-panels";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminTagsPage() {
  const tags = await prisma.tag.findMany({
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
          <h1 className="font-display text-3xl font-semibold tracking-tight">Tags</h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
            Blog tags for finer filtering. Each slug has a page at{" "}
            <code className="rounded bg-[var(--muted)] px-1 text-xs">/tags/…</code>.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full shrink-0">
          <Link href="/admin/categories">Categories overview</Link>
        </Button>
      </div>
      <TagPanel tags={tags} showHeading={false} />
    </div>
  );
}
