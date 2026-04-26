"use server";

import { revalidatePath } from "next/cache";
import { PostStatus, CampaignStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { AdminActionResult } from "@/types/admin-action";
import { requireAdmin } from "@/lib/auth-guard";
import { slugify } from "@/lib/slugify";
import { estimateReadingMinutes, plainTextFromTiptapJson } from "@/lib/reading-time";
import { saveLocalUpload } from "@/lib/storage";
import { getDefaultPostAuthorId } from "@/lib/post-author";
import { notifySubscribersOfPublishedPost } from "@/lib/subscriber-notifications";
import { sendSubscriberTestEmail } from "@/lib/subscriber-notifications";

function parseList(input: string) {
  return input
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function revalidateAdminCategoryRoutes() {
  revalidatePath("/admin/categories");
  revalidatePath("/admin/categories/posts");
  revalidatePath("/admin/categories/campaigns");
  revalidatePath("/admin/categories/tags");
}

function authFailure(e: unknown): AdminActionResult | null {
  if (e instanceof Error && (e.message === "Unauthorized" || e.message === "Forbidden")) {
    return { ok: false, message: "You don’t have permission to do that." };
  }
  return null;
}

function prismaToResult(e: unknown): AdminActionResult {
  const auth = authFailure(e);
  if (auth) return auth;
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
    return { ok: false, message: "That slug is already in use. Try a different one." };
  }
  console.error("Admin action error:", e);
  return { ok: false, message: "Something went wrong. Please try again." };
}

function jsonFromPlainText(text: string) {
  return JSON.stringify({
    type: "doc",
    content: text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => ({ type: "paragraph", content: [{ type: "text", text: line }] })),
  });
}

export async function savePost(formData: FormData): Promise<AdminActionResult> {
  try {
    const session = await requireAdmin();

    const id = String(formData.get("id") || "").trim();
    const title = String(formData.get("title") || "").trim();
    const excerpt = String(formData.get("excerpt") || "").trim();
    const subtitle = String(formData.get("subtitle") || "").trim();
    const contentRaw = String(formData.get("content") || "").trim();
    const existingCoverImage =
      String(formData.get("existingCoverImage") || "").trim() || null;
    const coverFile = formData.get("coverImageFile");
    let coverImage = existingCoverImage;
    const maxCoverBytes = 8 * 1024 * 1024;
    if (coverFile instanceof File && coverFile.size > 0) {
      if (coverFile.size > maxCoverBytes) {
        return {
          ok: false,
          message: `Cover image is too large (${(coverFile.size / (1024 * 1024)).toFixed(1)} MB). Maximum is 8 MB.`,
        };
      }
      const buffer = Buffer.from(await coverFile.arrayBuffer());
      const uploaded = await saveLocalUpload(buffer, coverFile.name, coverFile.type);
      coverImage = uploaded.publicPath;
      await prisma.mediaAsset.create({
        data: {
          filename: uploaded.filename,
          mimeType: coverFile.type || "application/octet-stream",
          size: uploaded.size,
          path: uploaded.publicPath,
          createdBy: session.user.id,
        },
      });
    }
    const fromPostCategories = formData
      .getAll("postCategories")
      .map((v) => String(v).trim())
      .filter(Boolean);
    const fromCategoryText = parseList(String(formData.get("categories") || ""));
    const categories = [...new Set([...fromPostCategories, ...fromCategoryText])];
    const tags = parseList(String(formData.get("tags") || ""));
    const status = (String(formData.get("status") || "DRAFT") as PostStatus) || "DRAFT";
    const featured = String(formData.get("featured") || "") === "on";
    const trending = String(formData.get("trending") || "") === "on";
    const seoTitle = String(formData.get("seoTitle") || "").trim() || null;
    const seoDescription = String(formData.get("seoDescription") || "").trim() || null;

    if (!title) {
      return { ok: false, message: "Title is required." };
    }

    const authorId = await getDefaultPostAuthorId();

    let content = contentRaw;
    if (!content) content = jsonFromPlainText(excerpt || title);
    if (!content.trim().startsWith("{")) {
      content = jsonFromPlainText(content);
    }
    // If editor JSON has no actual text, fall back to subtitle/excerpt so posts never render empty.
    if (!plainTextFromTiptapJson(content).trim()) {
      content = jsonFromPlainText(excerpt || subtitle || title);
    }

    const plain = plainTextFromTiptapJson(content);
    const readingTimeMin = estimateReadingMinutes(plain || title);
    const slug = slugify(String(formData.get("slug") || "") || title);
    const categoryRecords = await Promise.all(
      categories.map(async (name) => {
        const normalized = name.toLowerCase();
        return prisma.category.upsert({
          where: { slug: slugify(normalized) },
          update: { name },
          create: { name, slug: slugify(name) },
        });
      }),
    );
    const tagRecords = await Promise.all(
      tags.map(async (name) => {
        return prisma.tag.upsert({
          where: { slug: slugify(name) },
          update: { name },
          create: { name, slug: slugify(name) },
        });
      }),
    );

    const publishDate = status === "PUBLISHED" ? new Date() : null;

    if (id) {
      const existing = await prisma.post.findFirst({
        where: { id, deletedAt: null },
        select: { status: true },
      });
      if (!existing) return { ok: false, message: "Post not found." };

      const updated = await prisma.post.update({
        where: { id },
        data: {
          title,
          slug,
          subtitle: subtitle || null,
          excerpt: excerpt || null,
          content,
          coverImage,
          authorId,
          featured,
          trending,
          seoTitle,
          seoDescription,
          status,
          publishedAt: status === "PUBLISHED" ? publishDate : null,
          readingTimeMin,
          categories: { set: categoryRecords.map((c) => ({ id: c.id })) },
          tags: { set: tagRecords.map((t) => ({ id: t.id })) },
        },
        select: { id: true },
      });
      const transitionedToPublished = existing.status !== "PUBLISHED" && status === "PUBLISHED";
      if (transitionedToPublished) {
        try {
          await notifySubscribersOfPublishedPost(updated.id);
        } catch (notifyError) {
          console.error("Failed to send subscriber notifications:", notifyError);
        }
      }
      revalidatePath("/admin/posts");
      revalidatePath("/blog");
      revalidatePath("/news");
      revalidatePath("/");
      return { ok: true, message: "Post updated successfully." };
    }

    const created = await prisma.post.create({
      data: {
        title,
        slug,
        subtitle: subtitle || null,
        excerpt: excerpt || null,
        content,
        coverImage,
        authorId,
        featured,
        trending,
        seoTitle,
        seoDescription,
        status,
        publishedAt: status === "PUBLISHED" ? publishDate : null,
        readingTimeMin,
        categories: { connect: categoryRecords.map((c) => ({ id: c.id })) },
        tags: { connect: tagRecords.map((t) => ({ id: t.id })) },
      },
      select: { id: true },
    });
    if (status === "PUBLISHED") {
      try {
        await notifySubscribersOfPublishedPost(created.id);
      } catch (notifyError) {
        console.error("Failed to send subscriber notifications:", notifyError);
      }
    }
    revalidatePath("/admin/posts");
    revalidatePath("/blog");
    revalidatePath("/news");
    revalidatePath("/");
    return {
      ok: true,
      message: "Post created successfully.",
      redirectTo: `/admin/posts/${created.id}/edit`,
    };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function removePost(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "");
    if (!id) return { ok: false, message: "Missing post id." };
    await prisma.post.update({ where: { id }, data: { deletedAt: new Date() } });
    revalidatePath("/admin/posts");
    revalidatePath("/blog");
    return { ok: true, message: "Post moved to trash." };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function saveCampaign(formData: FormData): Promise<AdminActionResult> {
  try {
    const session = await requireAdmin();
    const id = String(formData.get("id") || "").trim();
    const title = String(formData.get("title") || "").trim();
    const slug = slugify(String(formData.get("slug") || "") || title);
    const summary = String(formData.get("summary") || "").trim();
    const descriptionRaw = String(formData.get("description") || "").trim();
    const existingHeroImage =
      String(formData.get("existingHeroImage") || "").trim() || null;
    const heroFile = formData.get("heroImageFile");
    let heroImage = existingHeroImage;
    const maxHeroBytes = 8 * 1024 * 1024;
    if (heroFile instanceof File && heroFile.size > 0) {
      if (heroFile.size > maxHeroBytes) {
        return {
          ok: false,
          message: `Hero image is too large (${(heroFile.size / (1024 * 1024)).toFixed(1)} MB). Maximum is 8 MB.`,
        };
      }
      const buffer = Buffer.from(await heroFile.arrayBuffer());
      const uploaded = await saveLocalUpload(buffer, heroFile.name, heroFile.type);
      heroImage = uploaded.publicPath;
      await prisma.mediaAsset.create({
        data: {
          filename: uploaded.filename,
          mimeType: heroFile.type || "application/octet-stream",
          size: uploaded.size,
          path: uploaded.publicPath,
          createdBy: session.user.id,
        },
      });
    }
    const ctaText = String(formData.get("ctaText") || "Take action").trim();
    const ctaLink = String(formData.get("ctaLink") || "").trim() || null;
    const campaignCategoryIdRaw = String(formData.get("campaignCategoryId") || "").trim();
    const categoryNew = String(formData.get("categoryNew") || "").trim();
    const status = (String(formData.get("status") || "ACTIVE") as CampaignStatus) || "ACTIVE";
    const featured = String(formData.get("featured") || "") === "on";
    const signupEnabled = String(formData.get("signupEnabled") || "") === "on";

    if (!title || !summary) {
      return { ok: false, message: "Title and summary are required." };
    }

    let description = descriptionRaw;
    if (!description) description = jsonFromPlainText(summary);
    if (!description.startsWith("{")) description = jsonFromPlainText(description);
    // Prevent empty TipTap docs from saving a blank campaign body.
    if (!plainTextFromTiptapJson(description).trim()) {
      description = jsonFromPlainText(summary);
    }

    let categoryId: string | null = null;
    if (campaignCategoryIdRaw) {
      const existing = await prisma.campaignCategory.findUnique({
        where: { id: campaignCategoryIdRaw },
      });
      if (existing) categoryId = existing.id;
    } else if (categoryNew) {
      const cat = await prisma.campaignCategory.upsert({
        where: { slug: slugify(categoryNew) },
        update: { name: categoryNew },
        create: { name: categoryNew, slug: slugify(categoryNew) },
      });
      categoryId = cat.id;
    }

    if (id) {
      await prisma.campaign.update({
        where: { id },
        data: {
          title,
          slug,
          summary,
          description,
          heroImage,
          ctaText,
          ctaLink,
          status,
          featured,
          signupEnabled,
          categoryId,
        },
      });
      revalidatePath("/admin/campaigns");
      revalidatePath("/campaigns");
      revalidatePath("/");
      return { ok: true, message: "Campaign updated successfully." };
    }

    const created = await prisma.campaign.create({
      data: {
        title,
        slug,
        summary,
        description,
        heroImage,
        ctaText,
        ctaLink,
        status,
        featured,
        signupEnabled,
        categoryId,
      },
    });
    revalidatePath("/admin/campaigns");
    revalidatePath("/campaigns");
    revalidatePath("/");
    return {
      ok: true,
      message: "Campaign created successfully.",
      redirectTo: `/admin/campaigns/${created.id}/edit`,
    };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function removeCampaign(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "");
    if (!id) return { ok: false, message: "Missing campaign id." };
    await prisma.campaign.update({ where: { id }, data: { deletedAt: new Date() } });
    revalidatePath("/admin/campaigns");
    revalidatePath("/campaigns");
    return { ok: true, message: "Campaign moved to trash." };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function saveSiteSettings(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const organizationName = String(formData.get("organizationName") || "People’s Coalition of Canada").trim();
    const tagline = String(formData.get("tagline") || "").trim();
    const donationUrl = String(formData.get("donationUrl") || "/donate").trim();
    const contactEmail = String(formData.get("contactEmail") || "hello@canadianpeople.org").trim();
    const footerNote = String(formData.get("footerNote") || "").trim();

    await prisma.siteSetting.upsert({
      where: { key: "public_brand" },
      update: { value: JSON.stringify({ organizationName, tagline, donationUrl }) },
      create: { key: "public_brand", value: JSON.stringify({ organizationName, tagline, donationUrl }) },
    });
    await prisma.siteSetting.upsert({
      where: { key: "public_contact" },
      update: { value: JSON.stringify({ contactEmail, footerNote }) },
      create: { key: "public_contact", value: JSON.stringify({ contactEmail, footerNote }) },
    });

    revalidatePath("/admin/settings");
    revalidatePath("/");
    return { ok: true, message: "Site settings saved." };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function sendTestSubscriberEmail(formData: FormData): Promise<AdminActionResult> {
  try {
    const session = await requireAdmin();
    const raw = String(formData.get("testEmail") || "").trim().toLowerCase();
    const target = raw || session.user.email?.trim().toLowerCase() || "";
    if (!target) {
      return { ok: false, message: "Add a test recipient email." };
    }
    const basicEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!basicEmail.test(target)) {
      return { ok: false, message: "Enter a valid test recipient email address." };
    }
    await sendSubscriberTestEmail(target);
    return { ok: true, message: `Test email sent to ${target}.` };
  } catch (e) {
    if (e instanceof Error && e.message.includes("SMTP is not configured")) {
      return { ok: false, message: e.message };
    }
    return prismaToResult(e);
  }
}

/** Post taxonomy (blog categories). */
export async function savePostCategory(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "").trim();
    const name = String(formData.get("name") || "").trim();
    const slugRaw = String(formData.get("slug") || "").trim();
    const description = String(formData.get("description") || "").trim() || null;
    if (!name) return { ok: false, message: "Name is required." };
    const slug = slugify(slugRaw || name);
    if (id) {
      await prisma.category.update({
        where: { id },
        data: { name, slug, description },
      });
      revalidateAdminCategoryRoutes();
      revalidatePath("/blog");
      revalidatePath("/categories");
      revalidatePath("/");
      return { ok: true, message: "Category updated." };
    }
    await prisma.category.create({
      data: { name, slug, description },
    });
    revalidateAdminCategoryRoutes();
    revalidatePath("/blog");
    revalidatePath("/categories");
    revalidatePath("/");
    return { ok: true, message: "Category created." };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function deletePostCategory(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "");
    if (!id) return { ok: false, message: "Missing category id." };
    await prisma.category.update({
      where: { id },
      data: { posts: { set: [] } },
    });
    await prisma.category.delete({ where: { id } });
    revalidateAdminCategoryRoutes();
    revalidatePath("/blog");
    revalidatePath("/categories");
    revalidatePath("/");
    return { ok: true, message: "Category removed." };
  } catch (e) {
    return prismaToResult(e);
  }
}

/** Campaign taxonomy. */
export async function saveCampaignCategory(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "").trim();
    const name = String(formData.get("name") || "").trim();
    const slugRaw = String(formData.get("slug") || "").trim();
    const description = String(formData.get("description") || "").trim() || null;
    if (!name) return { ok: false, message: "Name is required." };
    const slug = slugify(slugRaw || name);
    if (id) {
      await prisma.campaignCategory.update({
        where: { id },
        data: { name, slug, description },
      });
      revalidateAdminCategoryRoutes();
      revalidatePath("/campaigns");
      revalidatePath("/");
      return { ok: true, message: "Campaign category updated." };
    }
    await prisma.campaignCategory.create({
      data: { name, slug, description },
    });
    revalidateAdminCategoryRoutes();
    revalidatePath("/campaigns");
    revalidatePath("/");
    return { ok: true, message: "Campaign category created." };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function deleteCampaignCategory(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "");
    if (!id) return { ok: false, message: "Missing category id." };
    await prisma.campaign.updateMany({
      where: { categoryId: id },
      data: { categoryId: null },
    });
    await prisma.campaignCategory.delete({ where: { id } });
    revalidateAdminCategoryRoutes();
    revalidatePath("/campaigns");
    revalidatePath("/");
    return { ok: true, message: "Campaign category removed." };
  } catch (e) {
    return prismaToResult(e);
  }
}

/** Tags (blog). */
export async function saveTag(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "").trim();
    const name = String(formData.get("name") || "").trim();
    const slugRaw = String(formData.get("slug") || "").trim();
    if (!name) return { ok: false, message: "Name is required." };
    const slug = slugify(slugRaw || name);
    if (id) {
      await prisma.tag.update({
        where: { id },
        data: { name, slug },
      });
      revalidateAdminCategoryRoutes();
      revalidatePath("/blog");
      revalidatePath("/tags");
      revalidatePath("/");
      return { ok: true, message: "Tag updated." };
    }
    await prisma.tag.create({ data: { name, slug } });
    revalidateAdminCategoryRoutes();
    revalidatePath("/blog");
    revalidatePath("/tags");
    revalidatePath("/");
    return { ok: true, message: "Tag created." };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function deleteTag(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "");
    if (!id) return { ok: false, message: "Missing tag id." };
    await prisma.tag.update({
      where: { id },
      data: { posts: { set: [] } },
    });
    await prisma.tag.delete({ where: { id } });
    revalidateAdminCategoryRoutes();
    revalidatePath("/blog");
    revalidatePath("/tags");
    revalidatePath("/");
    return { ok: true, message: "Tag removed." };
  } catch (e) {
    return prismaToResult(e);
  }
}

/** Issue topics shown on /issues and homepage spotlight. */
export async function saveIssueTopic(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "").trim();
    const name = String(formData.get("name") || "").trim();
    const slugRaw = String(formData.get("slug") || "").trim();
    const description = String(formData.get("description") || "").trim() || null;
    const icon = String(formData.get("icon") || "").trim() || null;
    const linkUrl = String(formData.get("linkUrl") || "").trim() || null;
    const sortOrderRaw = String(formData.get("sortOrder") || "").trim();
    const sortOrder = Number.isFinite(Number(sortOrderRaw)) ? Number(sortOrderRaw) : 0;
    const featured = String(formData.get("featured") || "") === "on";
    if (!name) return { ok: false, message: "Issue name is required." };
    const slug = slugify(slugRaw || name);

    if (id) {
      await prisma.issueTopic.update({
        where: { id },
        data: { name, slug, description, icon, linkUrl, sortOrder, featured },
      });
      revalidatePath("/admin/issues");
      revalidatePath("/issues");
      revalidatePath("/");
      return { ok: true, message: "Issue updated." };
    }

    await prisma.issueTopic.create({
      data: { name, slug, description, icon, linkUrl, sortOrder, featured },
    });
    revalidatePath("/admin/issues");
    revalidatePath("/issues");
    revalidatePath("/");
    return { ok: true, message: "Issue created." };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function deleteIssueTopic(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "").trim();
    if (!id) return { ok: false, message: "Missing issue id." };
    await prisma.issueTopic.delete({ where: { id } });
    revalidatePath("/admin/issues");
    revalidatePath("/issues");
    revalidatePath("/");
    return { ok: true, message: "Issue removed." };
  } catch (e) {
    return prismaToResult(e);
  }
}

/** Downloadable/linked resources shown on /resources. */
export async function saveResourcePage(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "").trim();
    const title = String(formData.get("title") || "").trim();
    const slugRaw = String(formData.get("slug") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const fileUrl = String(formData.get("fileUrl") || "").trim();
    const fileType = String(formData.get("fileType") || "").trim() || null;
    const sortOrderRaw = String(formData.get("sortOrder") || "").trim();
    const sortOrder = Number.isFinite(Number(sortOrderRaw)) ? Number(sortOrderRaw) : 0;
    const published = String(formData.get("published") || "") === "on";

    if (!title || !description || !fileUrl) {
      return { ok: false, message: "Title, description, and file URL are required." };
    }
    const slug = slugify(slugRaw || title);

    if (id) {
      await prisma.resourcePage.update({
        where: { id },
        data: { title, slug, description, fileUrl, fileType, sortOrder, published },
      });
      revalidatePath("/admin/resources");
      revalidatePath("/resources");
      return { ok: true, message: "Resource updated." };
    }

    await prisma.resourcePage.create({
      data: { title, slug, description, fileUrl, fileType, sortOrder, published },
    });
    revalidatePath("/admin/resources");
    revalidatePath("/resources");
    return { ok: true, message: "Resource created." };
  } catch (e) {
    return prismaToResult(e);
  }
}

export async function deleteResourcePage(formData: FormData): Promise<AdminActionResult> {
  try {
    await requireAdmin();
    const id = String(formData.get("id") || "").trim();
    if (!id) return { ok: false, message: "Missing resource id." };
    await prisma.resourcePage.delete({ where: { id } });
    revalidatePath("/admin/resources");
    revalidatePath("/resources");
    return { ok: true, message: "Resource removed." };
  } catch (e) {
    return prismaToResult(e);
  }
}

