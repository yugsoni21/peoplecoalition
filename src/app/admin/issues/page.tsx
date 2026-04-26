import { prisma } from "@/lib/prisma";
import { IssueTopicsPanel } from "@/components/admin/issues-resources-panels";

export const dynamic = "force-dynamic";

export default async function AdminIssuesPage() {
  const issues = await prisma.issueTopic.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Issues</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
          Create, edit, and delete issue topics shown on the public issues page and homepage issue spotlight.
        </p>
      </div>
      <IssueTopicsPanel issues={issues} />
    </div>
  );
}
