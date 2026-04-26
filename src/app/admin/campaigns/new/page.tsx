import Link from "next/link";
import { CampaignForm } from "@/components/admin/campaign-form";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";

export default async function AdminCampaignNewPage() {
  const campaignCategories = await prisma.campaignCategory.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Create Campaign</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">Launch a new campaign with goals and media.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/campaigns">Back to campaigns</Link>
        </Button>
      </div>
      <CampaignForm campaignCategories={campaignCategories} />
    </div>
  );
}
