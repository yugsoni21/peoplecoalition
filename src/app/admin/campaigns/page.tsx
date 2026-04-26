import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { removeCampaign } from "@/actions/admin-actions";
import { AdminDeleteForm } from "@/components/admin/admin-delete-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string; status?: string }> };

export default async function AdminCampaignsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const status = sp.status?.trim() ?? "";

  const campaigns = await prisma.campaign.findMany({
    where: {
      deletedAt: null,
      ...(status ? { status: status as "ACTIVE" | "COMPLETED" | "ARCHIVED" } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { category: true },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Campaigns</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">Manage campaign operations with focused edit workflows.</p>
        </div>
        <Button asChild variant="accent"><Link href="/admin/campaigns/new">Create campaign</Link></Button>
      </div>

      <form action="/admin/campaigns" method="get" className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search campaigns" className="h-10 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm" />
        <select name="status" defaultValue={status} className="h-10 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm">
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <Button type="submit" variant="outline">Filter</Button>
      </form>

      <Card>
        <CardHeader><CardTitle>All campaigns</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="flex flex-col gap-3 rounded-xl border border-[var(--border)] p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium">{campaign.title}</p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">Updated {new Date(campaign.updatedAt).toLocaleString("en-CA")}</p>
                <div className="mt-2 flex gap-2">
                  <Badge variant={campaign.status === "ACTIVE" ? "accent" : "outline"}>{campaign.status.toLowerCase()}</Badge>
                  {campaign.featured ? <Badge variant="accent">featured</Badge> : null}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline"><Link href={`/campaigns/${campaign.slug}`} target="_blank">Preview</Link></Button>
                <Button asChild size="sm" variant="outline"><Link href={`/admin/campaigns/${campaign.id}/edit`}>Edit</Link></Button>
                <AdminDeleteForm action={removeCampaign} id={campaign.id} buttonClassName="text-red-600" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
