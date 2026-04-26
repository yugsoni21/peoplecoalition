import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { FolderOpen, Megaphone, Tag } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesOverviewPage() {
  const [postCount, campaignCatCount, tagCount] = await Promise.all([
    prisma.category.count(),
    prisma.campaignCategory.count(),
    prisma.tag.count(),
  ]);

  const cards = [
    {
      href: "/admin/categories/posts",
      title: "Post categories",
      count: postCount,
      description: "Blog & issues — public /categories/… pages and blog filters.",
      icon: FolderOpen,
    },
    {
      href: "/admin/categories/campaigns",
      title: "Campaign categories",
      count: campaignCatCount,
      description: "Filter and group advocacy campaigns on /campaigns.",
      icon: Megaphone,
    },
    {
      href: "/admin/categories/tags",
      title: "Tags",
      count: tagCount,
      description: "Blog tags with public /tags/… pages.",
      icon: Tag,
    },
  ] as const;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Categories</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
          Choose a type below for full create, edit, and remove workflows. Use the sidebar under
          &quot;Categories&quot; for quick access anytime.
        </p>
      </div>

      <ul className="grid gap-4 md:grid-cols-3">
        {cards.map(({ href, title, count, description, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm transition hover:border-[var(--accent-muted)] hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--muted)]">
                  <Icon className="h-5 w-5 text-[var(--foreground)]" />
                </span>
                <span className="font-display text-2xl font-semibold tabular-nums">{count}</span>
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold">{title}</h2>
              <p className="mt-2 flex-1 text-sm text-[var(--muted-foreground)]">{description}</p>
              <p className="mt-4 text-sm font-medium text-[var(--accent)]">Manage →</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
