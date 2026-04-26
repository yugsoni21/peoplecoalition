import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { IssueIcon } from "@/components/site/issue-icon";

export const dynamic = "force-dynamic";

export default async function IssuesPage() {
  const issues = await prisma.issueTopic.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Featured issues</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">Priority issues and campaigns where your participation can make a real impact.</p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {issues.map((issue) => (
          <li key={issue.id}>
            <Link href={`/issues/${issue.slug}`} className="flex items-start gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 hover:shadow-md">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-muted)] text-[var(--accent)] [&_svg]:h-4 [&_svg]:w-4">
                <IssueIcon name={issue.icon} seed={issue.slug} />
              </span>
              <div className="min-w-0">
                <p className="font-medium">{issue.name}</p>
                <p className="mt-1 overflow-hidden text-ellipsis whitespace-nowrap text-sm text-[var(--muted-foreground)]">
                  {issue.description}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
