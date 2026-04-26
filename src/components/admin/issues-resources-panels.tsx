"use client";

import { useRouter } from "next/navigation";
import {
  deleteIssueTopic,
  deleteResourcePage,
  saveIssueTopic,
  saveResourcePage,
} from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { applyAdminActionResult } from "@/lib/admin-action-feedback";
import type { AdminActionResult } from "@/types/admin-action";

function AdminForm({
  action,
  className,
  children,
}: {
  action: (formData: FormData) => Promise<AdminActionResult>;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <form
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

const input = "h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm";
const label = "text-xs font-medium text-[var(--muted-foreground)]";

type IssueItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  linkUrl: string | null;
  sortOrder: number;
  featured: boolean;
};

type ResourceItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  fileUrl: string;
  fileType: string | null;
  sortOrder: number;
  published: boolean;
};

export function IssueTopicsPanel({ issues }: { issues: IssueItem[] }) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm">
      <h2 className="font-display text-xl font-semibold">Issue topics</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
        Manage the items shown on <code className="rounded bg-[var(--muted)] px-1 text-xs">/issues</code> and homepage issue spotlight.
      </p>

      <AdminForm
        action={saveIssueTopic}
        className="mt-5 grid gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/20 p-4 sm:grid-cols-2"
      >
        <p className="sm:col-span-2 text-sm font-medium">Add issue</p>
        <div className="space-y-1">
          <label className={label}>Name</label>
          <input name="name" required className={input} placeholder="e.g. Housing affordability" />
        </div>
        <div className="space-y-1">
          <label className={label}>Slug (optional)</label>
          <input name="slug" className={input} placeholder="auto from name" />
        </div>
        <div className="space-y-1">
          <label className={label}>Icon (lucide name or emoji)</label>
          <input name="icon" className={input} placeholder="e.g. House" />
        </div>
        <div className="space-y-1">
          <label className={label}>Sort order</label>
          <input name="sortOrder" type="number" defaultValue={0} className={input} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className={label}>Description</label>
          <textarea name="description" rows={2} className={`${input} min-h-[4.5rem] py-2`} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className={label}>Link URL (optional)</label>
          <input name="linkUrl" className={input} placeholder="/blog?category=housing" />
        </div>
        <label className="sm:col-span-2 inline-flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" defaultChecked />
          Featured
        </label>
        <div className="sm:col-span-2">
          <Button type="submit" variant="accent" className="rounded-full">
            Create issue
          </Button>
        </div>
      </AdminForm>

      <div className="mt-6 space-y-0 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
        {issues.length === 0 ? (
          <p className="p-4 text-sm text-[var(--muted-foreground)]">No issues yet.</p>
        ) : (
          issues.map((issue) => (
            <div key={issue.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
              <AdminForm action={saveIssueTopic} className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input type="hidden" name="id" value={issue.id} />
                <div className="space-y-1">
                  <span className={label}>Name</span>
                  <input name="name" defaultValue={issue.name} required className={input} />
                </div>
                <div className="space-y-1">
                  <span className={label}>Slug</span>
                  <input name="slug" defaultValue={issue.slug} className={input} />
                </div>
                <div className="space-y-1">
                  <span className={label}>Icon</span>
                  <input name="icon" defaultValue={issue.icon ?? ""} className={input} />
                </div>
                <div className="space-y-1">
                  <span className={label}>Sort</span>
                  <input name="sortOrder" type="number" defaultValue={issue.sortOrder} className={input} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <span className={label}>Description</span>
                  <input name="description" defaultValue={issue.description ?? ""} className={input} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <span className={label}>Link URL</span>
                  <input name="linkUrl" defaultValue={issue.linkUrl ?? ""} className={input} />
                </div>
                <label className="sm:col-span-2 inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" name="featured" defaultChecked={issue.featured} />
                  Featured
                </label>
                <div className="sm:col-span-2">
                  <Button type="submit" variant="outline" size="sm" className="rounded-full">
                    Save changes
                  </Button>
                </div>
              </AdminForm>
              <AdminForm action={deleteIssueTopic}>
                <input type="hidden" name="id" value={issue.id} />
                <Button type="submit" variant="outline" size="sm" className="rounded-full text-red-700 border-red-200 hover:bg-red-50">
                  Remove
                </Button>
              </AdminForm>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export function ResourcePagesPanel({ resources }: { resources: ResourceItem[] }) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm">
      <h2 className="font-display text-xl font-semibold">Resources</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
        Manage downloadable or linked resources on <code className="rounded bg-[var(--muted)] px-1 text-xs">/resources</code>.
      </p>

      <AdminForm
        action={saveResourcePage}
        className="mt-5 grid gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/20 p-4 sm:grid-cols-2"
      >
        <p className="sm:col-span-2 text-sm font-medium">Add resource</p>
        <div className="space-y-1">
          <label className={label}>Title</label>
          <input name="title" required className={input} />
        </div>
        <div className="space-y-1">
          <label className={label}>Slug (optional)</label>
          <input name="slug" className={input} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className={label}>Description</label>
          <textarea name="description" rows={2} required className={`${input} min-h-[4.5rem] py-2`} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className={label}>File or link URL</label>
          <input name="fileUrl" required className={input} placeholder="https://..." />
        </div>
        <div className="space-y-1">
          <label className={label}>File type (optional)</label>
          <input name="fileType" className={input} placeholder="PDF" />
        </div>
        <div className="space-y-1">
          <label className={label}>Sort order</label>
          <input name="sortOrder" type="number" defaultValue={0} className={input} />
        </div>
        <label className="sm:col-span-2 inline-flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked />
          Published
        </label>
        <div className="sm:col-span-2">
          <Button type="submit" variant="accent" className="rounded-full">
            Create resource
          </Button>
        </div>
      </AdminForm>

      <div className="mt-6 space-y-0 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
        {resources.length === 0 ? (
          <p className="p-4 text-sm text-[var(--muted-foreground)]">No resources yet.</p>
        ) : (
          resources.map((resource) => (
            <div key={resource.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
              <AdminForm action={saveResourcePage} className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input type="hidden" name="id" value={resource.id} />
                <div className="space-y-1">
                  <span className={label}>Title</span>
                  <input name="title" defaultValue={resource.title} required className={input} />
                </div>
                <div className="space-y-1">
                  <span className={label}>Slug</span>
                  <input name="slug" defaultValue={resource.slug} className={input} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <span className={label}>Description</span>
                  <input name="description" defaultValue={resource.description} required className={input} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <span className={label}>URL</span>
                  <input name="fileUrl" defaultValue={resource.fileUrl} required className={input} />
                </div>
                <div className="space-y-1">
                  <span className={label}>Type</span>
                  <input name="fileType" defaultValue={resource.fileType ?? ""} className={input} />
                </div>
                <div className="space-y-1">
                  <span className={label}>Sort</span>
                  <input name="sortOrder" type="number" defaultValue={resource.sortOrder} className={input} />
                </div>
                <label className="sm:col-span-2 inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" name="published" defaultChecked={resource.published} />
                  Published
                </label>
                <div className="sm:col-span-2">
                  <Button type="submit" variant="outline" size="sm" className="rounded-full">
                    Save changes
                  </Button>
                </div>
              </AdminForm>
              <AdminForm action={deleteResourcePage}>
                <input type="hidden" name="id" value={resource.id} />
                <Button type="submit" variant="outline" size="sm" className="rounded-full text-red-700 border-red-200 hover:bg-red-50">
                  Remove
                </Button>
              </AdminForm>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
