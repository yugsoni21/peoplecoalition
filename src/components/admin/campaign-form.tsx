"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveCampaign } from "@/actions/admin-actions";
import { TipTapEditor } from "@/components/editor/tiptap-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { runAdminFormAction } from "@/lib/admin-action-feedback";
import { toast } from "sonner";

const MAX_HERO_MB = 8;
const MAX_HERO_BYTES = MAX_HERO_MB * 1024 * 1024;

type CampaignCategoryOption = { id: string; name: string };
type Campaign = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  heroImage: string | null;
  ctaText: string;
  ctaLink: string | null;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  featured: boolean;
  signupEnabled: boolean;
  categoryId: string | null;
  category: { name: string } | null;
};

const selectClass = "h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm";

export function CampaignForm({
  campaign,
  campaignCategories = [],
}: {
  campaign?: Campaign;
  campaignCategories?: CampaignCategoryOption[];
}) {
  const router = useRouter();
  const [heroHint, setHeroHint] = useState<string | null>(null);

  return (
    <form
      action={async (formData) => {
        const file = formData.get("heroImageFile");
        if (file instanceof File && file.size > MAX_HERO_BYTES) {
          toast.error(
            `Hero image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum is ${MAX_HERO_MB} MB.`,
            { duration: 10_000 },
          );
          return;
        }
        await runAdminFormAction(() => saveCampaign(formData), router);
      }}
      className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
    >
      <input type="hidden" name="id" value={campaign?.id ?? ""} />
      <input type="hidden" name="existingHeroImage" value={campaign?.heroImage ?? ""} />
      <div className="grid gap-4 md:grid-cols-2">
        <Input name="title" placeholder="Campaign title" defaultValue={campaign?.title} required />
        <Input name="slug" placeholder="campaign-slug (optional)" defaultValue={campaign?.slug} />
      </div>
      <Textarea name="summary" placeholder="Summary" defaultValue={campaign?.summary} required />
      <TipTapEditor name="description" initialJson={campaign?.description} placeholder="Campaign details..." />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Hero image</label>
          <Input
            name="heroImageFile"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f && f.size > MAX_HERO_BYTES) {
                setHeroHint(`This file is ${(f.size / (1024 * 1024)).toFixed(1)} MB. Maximum is ${MAX_HERO_MB} MB.`);
              } else {
                setHeroHint(null);
              }
            }}
          />
          <p className="text-xs text-[var(--muted-foreground)]">Up to {MAX_HERO_MB} MB.</p>
          {heroHint ? <p className="text-sm font-medium text-red-600">{heroHint}</p> : null}
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-medium" htmlFor="campaign-category">
              Category
            </label>
            <Link
              href="/admin/categories/campaigns"
              className="text-xs text-[var(--accent)] underline-offset-2 hover:underline"
            >
              Manage campaign categories
            </Link>
          </div>
          <select
            id="campaign-category"
            name="campaignCategoryId"
            className={selectClass}
            defaultValue={campaign?.categoryId ?? ""}
          >
            <option value="">No category</option>
            {campaignCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <Input
            name="categoryNew"
            placeholder="Or type a new category name (created on save)"
            defaultValue=""
          />
          <p className="text-xs text-[var(--muted-foreground)]">
            Leave the dropdown on &quot;No category&quot; and fill the field above to create a new campaign category.
          </p>
        </div>
      </div>
      {campaign?.heroImage ? (
        <div className="relative h-44 w-full max-w-md overflow-hidden rounded-xl border border-[var(--border)]">
          <Image src={campaign.heroImage} alt="Current campaign hero" fill className="object-cover" />
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Input name="ctaText" placeholder="CTA button text" defaultValue={campaign?.ctaText ?? "Take action"} />
        <Input name="ctaLink" placeholder="CTA button link" defaultValue={campaign?.ctaLink ?? ""} />
      </div>
      <select name="status" defaultValue={campaign?.status ?? "ACTIVE"} className="h-11 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm">
        <option value="ACTIVE">Active</option>
        <option value="COMPLETED">Completed</option>
        <option value="ARCHIVED">Archived</option>
      </select>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={campaign?.featured} /> Featured
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="signupEnabled" defaultChecked={campaign?.signupEnabled} /> Signup enabled
        </label>
      </div>
      <Button type="submit" variant="accent" disabled={!!heroHint}>
        {campaign ? "Update campaign" : "Create campaign"}
      </Button>
    </form>
  );
}
