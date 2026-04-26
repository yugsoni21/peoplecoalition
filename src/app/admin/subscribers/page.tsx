import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  const [subscribers, total] = await Promise.all([
    prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.newsletterSubscriber.count(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Subscribers</h1>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/api/admin/subscribers-export">Download CSV</Link>
        </Button>
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm">
        <div className="mb-3 text-sm text-[var(--muted-foreground)]">
          Total subscribers: {total.toLocaleString()}
          {subscribers.length < total ? (
            <span className="block text-xs">Showing latest {subscribers.length} below.</span>
          ) : null}
        </div>
        <ul className="divide-y divide-[var(--border)] text-sm">
          {subscribers.map((s) => (
            <li key={s.id} className="flex items-center justify-between py-2">
              <span>{s.email}</span>
              <span className="text-[var(--muted-foreground)]">{new Date(s.createdAt).toLocaleDateString("en-CA")}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
