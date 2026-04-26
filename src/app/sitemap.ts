import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let posts: { slug: string; updatedAt: Date }[] = [];
  let campaigns: { slug: string; updatedAt: Date }[] = [];
  let categories: { slug: string; updatedAt: Date }[] = [];
  let tags: { slug: string; updatedAt: Date }[] = [];
  let issues: { slug: string; updatedAt: Date }[] = [];
  try {
    [posts, campaigns, categories, tags, issues] = await Promise.all([
      prisma.post.findMany({ where: { deletedAt: null, status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      prisma.campaign.findMany({ where: { deletedAt: null, status: { not: "ARCHIVED" } }, select: { slug: true, updatedAt: true } }),
      prisma.category.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.tag.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.issueTopic.findMany({ select: { slug: true, updatedAt: true } }),
    ]);
  } catch {
    // Allow builds without DATABASE_URL (e.g., CI preview before DB binding).
  }

  const base = siteConfig.url;
  return [
    "",
    "/about",
    "/about-us",
    "/blog",
    "/news",
    "/campaigns",
    "/get-involved",
    "/contact",
    "/issues",
    "/search",
    "/resources",
    "/events",
    "/newsletter",
    "/donate",
    "/privacy",
    "/terms",
    ...posts.map((p) => `/blog/${p.slug}`),
    ...campaigns.map((c) => `/campaigns/${c.slug}`),
    ...issues.map((i) => `/issues/${i.slug}`),
    ...categories.map((c) => `/categories/${c.slug}`),
    ...tags.map((t) => `/tags/${t.slug}`),
  ].map((path) => ({ url: `${base}${path}`, lastModified: new Date() }));
}
