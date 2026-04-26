"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { savePost } from "@/actions/admin-actions";
import { TipTapEditor } from "@/components/editor/tiptap-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { runAdminFormAction } from "@/lib/admin-action-feedback";
import { toast } from "sonner";

const MAX_COVER_MB = 8;
const MAX_COVER_BYTES = MAX_COVER_MB * 1024 * 1024;

type CategoryOption = { id: string; name: string };
type Post = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  coverImage: string | null;
  content: string;
  seoTitle: string | null;
  seoDescription: string | null;
  featured: boolean;
  trending: boolean;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED";
  categories: { name: string }[];
  tags: { name: string }[];
};

const selectClass =
  "min-h-[9rem] w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm";

export function PostForm({
  post,
  postCategories = [],
}: {
  post?: Post;
  postCategories?: CategoryOption[];
}) {
  const router = useRouter();
  const [coverHint, setCoverHint] = useState<string | null>(null);
  const selectedCategoryNames = post?.categories?.map((c) => c.name) ?? [];

  return (
    <form
      action={async (formData) => {
        const file = formData.get("coverImageFile");
        if (file instanceof File && file.size > MAX_COVER_BYTES) {
          toast.error(
            `Cover image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum is ${MAX_COVER_MB} MB—compress it or choose a smaller file.`,
            { duration: 10_000 },
          );
          return;
        }
        await runAdminFormAction(() => savePost(formData), router);
      }}
      className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
    >
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <input type="hidden" name="existingCoverImage" value={post?.coverImage ?? ""} />

      <div className="grid gap-4 md:grid-cols-2">
        <Input name="title" placeholder="Post title" defaultValue={post?.title} required />
        <Input name="slug" placeholder="post-slug (optional)" defaultValue={post?.slug} />
      </div>

      <Input name="subtitle" placeholder="Subtitle" defaultValue={post?.subtitle ?? ""} />
      <Textarea name="excerpt" placeholder="Excerpt" defaultValue={post?.excerpt ?? ""} />

      <div className="space-y-2">
        <label className="text-sm font-medium">Cover image</label>
        <Input
          name="coverImageFile"
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && f.size > MAX_COVER_BYTES) {
              setCoverHint(`This file is ${(f.size / (1024 * 1024)).toFixed(1)} MB. Maximum is ${MAX_COVER_MB} MB.`);
            } else {
              setCoverHint(null);
            }
          }}
        />
        <p className="text-xs text-[var(--muted-foreground)]">JPEG, PNG, or WebP — up to {MAX_COVER_MB} MB.</p>
        {coverHint ? <p className="text-sm font-medium text-red-600">{coverHint}</p> : null}
        {post?.coverImage ? (
          <div className="relative h-44 w-full max-w-md overflow-hidden rounded-xl border border-[var(--border)]">
            <Image src={post.coverImage} alt="Current cover" fill className="object-cover" />
          </div>
        ) : (
          <p className="text-xs text-[var(--muted-foreground)]">Upload a file to set the cover image.</p>
        )}
      </div>

      <TipTapEditor name="content" initialJson={post?.content} placeholder="Write the article..." />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-medium" htmlFor="post-categories-select">
              Post categories
            </label>
            <Link
              href="/admin/categories/posts"
              className="text-xs text-[var(--accent)] underline-offset-2 hover:underline"
            >
              Create &amp; manage categories
            </Link>
          </div>
          <select
            id="post-categories-select"
            name="postCategories"
            multiple
            className={selectClass}
            defaultValue={selectedCategoryNames}
          >
            {postCategories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-[var(--muted-foreground)]">
            Hold Ctrl (Windows) or ⌘ (Mac) to select multiple. Names you add below are created when you save.
          </p>
          <Input
            name="categories"
            placeholder="Additional categories (comma-separated — created on save if new)"
            defaultValue=""
          />
        </div>
        <Input name="tags" placeholder="Tags (comma-separated)" defaultValue={post?.tags?.map((t) => t.name).join(", ")} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 md:items-end">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/20 px-3 py-2 text-sm">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Author</p>
          <p className="mt-0.5 font-medium">Admin</p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">All posts are attributed to the site admin.</p>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-[var(--muted-foreground)]" htmlFor="post-status">
            Status
          </label>
          <select
            id="post-status"
            name="status"
            defaultValue={post?.status ?? "DRAFT"}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="SCHEDULED">Scheduled</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input name="seoTitle" placeholder="SEO title" defaultValue={post?.seoTitle ?? ""} />
        <Input name="seoDescription" placeholder="SEO description" defaultValue={post?.seoDescription ?? ""} />
      </div>

      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={post?.featured} /> Featured
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="trending" defaultChecked={post?.trending} /> Trending
        </label>
      </div>

      <Button type="submit" variant="accent" disabled={!!coverHint}>
        {post ? "Update post" : "Create post"}
      </Button>
    </form>
  );
}
