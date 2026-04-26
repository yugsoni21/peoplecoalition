import Link from "next/link";
import { CampaignCategoryPanel } from "@/components/admin/taxonomy-panels";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminCampaignCategoriesPage() {
  const campaignCategories = await prisma.campaignCategory.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          campaigns: { where: { deletedAt: null } },
        },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Campaign categories</h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
            Group public campaigns on{" "}
            <Link href="/campaigns" className="text-[var(--accent)] underline-offset-2 hover:underline">
              /campaigns
            </Link>
            . Removing a category unsets it on campaigns that used it.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full shrink-0">
          <Link href="/admin/categories">Categories overview</Link>
        </Button>
      </div>
      <CampaignCategoryPanel categories={campaignCategories} showHeading={false} />
    </div>
  );
}
