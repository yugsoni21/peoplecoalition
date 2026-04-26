import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  const resources = await prisma.resourcePage.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Resources</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">Toolkits, briefs, and downloads for community action.</p>
      <ul className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {resources.map((r) => (
          <li key={r.id} className="py-5">
            <a href={r.fileUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--accent)] underline underline-offset-4">{r.title}</a>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">{r.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
