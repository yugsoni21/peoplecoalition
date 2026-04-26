import { prisma } from "@/lib/prisma";
import { ResourcePagesPanel } from "@/components/admin/issues-resources-panels";

export const dynamic = "force-dynamic";

export default async function AdminResourcesPage() {
  const resources = await prisma.resourcePage.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Resources</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
          Add, edit, and remove downloadable or external resources displayed on the public resources page.
        </p>
      </div>
      <ResourcePagesPanel resources={resources} />
    </div>
  );
}
