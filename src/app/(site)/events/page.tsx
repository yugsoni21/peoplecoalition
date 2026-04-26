import { format } from "date-fns";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event.findMany({ where: { published: true }, orderBy: { startsAt: "asc" } });
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Events</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">Upcoming forums, workshops, and campaign sessions.</p>
      <div className="mt-8 space-y-4">
        {events.map((e) => (
          <article key={e.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="font-display text-2xl font-semibold">{e.title}</h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">{format(e.startsAt, "MMMM d, yyyy h:mm a")} · {e.location ?? "Online"}</p>
            <p className="mt-3 text-[var(--muted-foreground)]">{e.summary}</p>
            {e.virtualUrl ? <a className="mt-3 inline-block text-sm text-[var(--accent)] underline underline-offset-4" href={e.virtualUrl} target="_blank" rel="noopener noreferrer">Event link</a> : null}
          </article>
        ))}
      </div>
    </div>
  );
}
