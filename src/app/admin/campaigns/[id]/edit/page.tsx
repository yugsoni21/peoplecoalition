import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CampaignForm } from "@/components/admin/campaign-form";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ id: string }> };

export default async function AdminCampaignEditPage({ params }: Props) {
  const { id } = await params;
  const [campaign, campaignCategories] = await Promise.all([
    prisma.campaign.findFirst({ where: { id, deletedAt: null }, include: { category: true } }),
    prisma.campaignCategory.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!campaign) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Edit Campaign</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">Update campaign details and assets.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline"><Link href={`/campaigns/${campaign.slug}`} target="_blank">Preview</Link></Button>
          <Button asChild variant="outline"><Link href="/admin/campaigns">Back to campaigns</Link></Button>
        </div>
      </div>
      <CampaignForm campaign={campaign as never} campaignCategories={campaignCategories} />
    </div>
  );
}
