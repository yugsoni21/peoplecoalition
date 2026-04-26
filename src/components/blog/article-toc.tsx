"use client";

type Item = { id: string; text: string };

export function ArticleToc({ items }: { items: Item[] }) {
  if (items.length < 2) return null;
  return (
    <nav
      aria-label="On this page"
      className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 lg:sticky lg:top-24"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
        On this page
      </p>
      <ol className="mt-3 space-y-2 text-sm">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              className="text-[var(--muted-foreground)] hover:text-[var(--accent)]"
            >
              {it.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
