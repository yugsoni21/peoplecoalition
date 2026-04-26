"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  deleteCampaignCategory,
  deletePostCategory,
  deleteTag,
  saveCampaignCategory,
  savePostCategory,
  saveTag,
} from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { applyAdminActionResult } from "@/lib/admin-action-feedback";
import type { AdminActionResult } from "@/types/admin-action";

function TaxonomyForm({
  action,
  className,
  id,
  children,
}: {
  action: (formData: FormData) => Promise<AdminActionResult>;
  className?: string;
  id?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <form
      id={id}
      action={async (formData) => {
        const result = await action(formData);
        applyAdminActionResult(result, router);
      }}
      className={className}
    >
      {children}
    </form>
  );
}

const input =
  "h-10 w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm";
const label = "text-xs font-medium text-[var(--muted-foreground)]";

type PostCat = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count: { posts: number };
};

type CampCat = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count: { campaigns: number };
};

type TagRow = {
  id: string;
  name: string;
  slug: string;
  _count: { posts: number };
};

export function PostCategoryPanel({
  categories,
  showHeading = true,
}: {
  categories: PostCat[];
  showHeading?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm">
      {showHeading ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold">Post categories</h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Used on the blog and issue links. Each slug maps to a public page under{" "}
              <code className="rounded bg-[var(--muted)] px-1 text-xs">/categories/…</code> and filters on{" "}
              <Link href="/blog" className="text-[var(--accent)] underline-offset-2 hover:underline">
                /blog
              </Link>
              .
            </p>
          </div>
        </div>
      ) : null}

      <TaxonomyForm
        id="add-post-category"
        action={savePostCategory}
        className={`grid gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/20 p-4 sm:grid-cols-2 ${showHeading ? "mt-5" : ""}`}
      >
        <p className="sm:col-span-2 text-sm font-medium">Add category</p>
        <div className="space-y-1">
          <label className={label} htmlFor="new-pc-name">
            Name
          </label>
          <input id="new-pc-name" name="name" required placeholder="e.g. Housing" className={input} />
        </div>
        <div className="space-y-1">
          <label className={label} htmlFor="new-pc-slug">
            Slug (optional)
          </label>
          <input id="new-pc-slug" name="slug" placeholder="auto from name" className={input} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className={label} htmlFor="new-pc-desc">
            Description
          </label>
          <textarea
            id="new-pc-desc"
            name="description"
            rows={2}
            className={`${input} min-h-[4rem] py-2`}
            placeholder="Short description for editors"
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" variant="accent" className="rounded-full">
            Create category
          </Button>
        </div>
      </TaxonomyForm>

      <div className="mt-6 space-y-0 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
        {categories.length === 0 ? (
          <p className="p-4 text-sm text-[var(--muted-foreground)]">No categories yet.</p>
        ) : (
          categories.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
              <TaxonomyForm action={savePostCategory} className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input type="hidden" name="id" value={c.id} />
                <div className="space-y-1">
                  <span className={label}>Name</span>
                  <input name="name" defaultValue={c.name} required className={input} />
                </div>
                <div className="space-y-1">
                  <span className={label}>Slug</span>
                  <input name="slug" defaultValue={c.slug} className={input} />
                </div>
                <div className="space-y-1 sm:col-span-2 lg:col-span-2">
                  <span className={label}>Description</span>
                  <input name="description" defaultValue={c.description ?? ""} className={input} />
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-4">
                  <Button type="submit" variant="outline" size="sm" className="rounded-full">
                    Save changes
                  </Button>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {c._count.posts} post{c._count.posts === 1 ? "" : "s"}
                  </span>
                  <Link
                    href={`/categories/${c.slug}`}
                    className="text-xs text-[var(--accent)] underline-offset-2 hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    View public →
                  </Link>
                </div>
              </TaxonomyForm>
              <TaxonomyForm action={deletePostCategory} className="shrink-0">
                <input type="hidden" name="id" value={c.id} />
                <Button type="submit" variant="outline" size="sm" className="rounded-full text-red-700 border-red-200 hover:bg-red-50">
                  Remove
                </Button>
              </TaxonomyForm>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export function CampaignCategoryPanel({
  categories,
  showHeading = true,
}: {
  categories: CampCat[];
  showHeading?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm">
      {showHeading ? (
        <div>
          <h2 className="font-display text-xl font-semibold">Campaign categories</h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Filter campaigns on the public{" "}
            <Link href="/campaigns" className="text-[var(--accent)] underline-offset-2 hover:underline">
              /campaigns
            </Link>{" "}
            page.
          </p>
        </div>
      ) : null}

      <TaxonomyForm
        id="add-campaign-category"
        action={saveCampaignCategory}
        className={`grid gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/20 p-4 sm:grid-cols-2 ${showHeading ? "mt-5" : ""}`}
      >
        <p className="sm:col-span-2 text-sm font-medium">Add campaign category</p>
        <div className="space-y-1">
          <label className={label} htmlFor="new-cc-name">
            Name
          </label>
          <input id="new-cc-name" name="name" required className={input} />
        </div>
        <div className="space-y-1">
          <label className={label} htmlFor="new-cc-slug">
            Slug (optional)
          </label>
          <input id="new-cc-slug" name="slug" className={input} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className={label} htmlFor="new-cc-desc">
            Description
          </label>
          <textarea id="new-cc-desc" name="description" rows={2} className={`${input} min-h-[4rem] py-2`} />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" variant="accent" className="rounded-full">
            Create
          </Button>
        </div>
      </TaxonomyForm>

      <div className="mt-6 space-y-0 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
        {categories.length === 0 ? (
          <p className="p-4 text-sm text-[var(--muted-foreground)]">No campaign categories yet.</p>
        ) : (
          categories.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
              <TaxonomyForm action={saveCampaignCategory} className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input type="hidden" name="id" value={c.id} />
                <div className="space-y-1">
                  <span className={label}>Name</span>
                  <input name="name" defaultValue={c.name} required className={input} />
                </div>
                <div className="space-y-1">
                  <span className={label}>Slug</span>
                  <input name="slug" defaultValue={c.slug} className={input} />
                </div>
                <div className="space-y-1 sm:col-span-2 lg:col-span-2">
                  <span className={label}>Description</span>
                  <input name="description" defaultValue={c.description ?? ""} className={input} />
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-4">
                  <Button type="submit" variant="outline" size="sm" className="rounded-full">
                    Save
                  </Button>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {c._count.campaigns} campaign{c._count.campaigns === 1 ? "" : "s"}
                  </span>
                </div>
              </TaxonomyForm>
              <TaxonomyForm action={deleteCampaignCategory}>
                <input type="hidden" name="id" value={c.id} />
                <Button type="submit" variant="outline" size="sm" className="rounded-full text-red-700 border-red-200 hover:bg-red-50">
                  Remove
                </Button>
              </TaxonomyForm>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export function TagPanel({ tags, showHeading = true }: { tags: TagRow[]; showHeading?: boolean }) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm">
      {showHeading ? (
        <div>
          <h2 className="font-display text-xl font-semibold">Tags</h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Blog tags; each slug has a public page at{" "}
            <code className="rounded bg-[var(--muted)] px-1 text-xs">/tags/…</code>.
          </p>
        </div>
      ) : null}

      <TaxonomyForm
        id="add-tag"
        action={saveTag}
        className={`flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/20 p-4 ${showHeading ? "mt-5" : ""}`}
      >
        <div className="min-w-[10rem] flex-1 space-y-1">
          <label className={label} htmlFor="new-tag-name">
            Name
          </label>
          <input id="new-tag-name" name="name" required placeholder="e.g. Federal budget" className={input} />
        </div>
        <div className="min-w-[10rem] flex-1 space-y-1">
          <label className={label} htmlFor="new-tag-slug">
            Slug (optional)
          </label>
          <input id="new-tag-slug" name="slug" className={input} />
        </div>
        <Button type="submit" variant="accent" className="rounded-full shrink-0">
          Add tag
        </Button>
      </TaxonomyForm>

      <div className="mt-6 space-y-0 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
        {tags.length === 0 ? (
          <p className="p-4 text-sm text-[var(--muted-foreground)]">No tags yet.</p>
        ) : (
          tags.map((t) => (
            <div key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
              <TaxonomyForm action={saveTag} className="flex flex-1 flex-wrap items-end gap-3">
                <input type="hidden" name="id" value={t.id} />
                <div className="min-w-[8rem] flex-1 space-y-1">
                  <span className={label}>Name</span>
                  <input name="name" defaultValue={t.name} required className={input} />
                </div>
                <div className="min-w-[8rem] flex-1 space-y-1">
                  <span className={label}>Slug</span>
                  <input name="slug" defaultValue={t.slug} className={input} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="submit" variant="outline" size="sm" className="rounded-full">
                    Save
                  </Button>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {t._count.posts} post{t._count.posts === 1 ? "" : "s"}
                  </span>
                  <Link
                    href={`/tags/${t.slug}`}
                    className="text-xs text-[var(--accent)] underline-offset-2 hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    View →
                  </Link>
                </div>
              </TaxonomyForm>
              <TaxonomyForm action={deleteTag}>
                <input type="hidden" name="id" value={t.id} />
                <Button type="submit" variant="outline" size="sm" className="rounded-full text-red-700 border-red-200 hover:bg-red-50">
                  Remove
                </Button>
              </TaxonomyForm>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
