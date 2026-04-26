import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const team = await prisma.teamMember.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Team</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">Organizers, researchers, and campaign staff supporting public-interest work.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((member) => (
          <article key={member.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="font-display text-xl font-semibold">{member.name}</h2>
            <p className="mt-1 text-sm text-[var(--accent)]">{member.role}</p>
            {member.bio ? <p className="mt-3 text-sm text-[var(--muted-foreground)]">{member.bio}</p> : null}
          </article>
        ))}
      </div>
    </div>
  );
}
