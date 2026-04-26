import { prisma } from "@/lib/prisma";
import { publishedPostFilter, publicCampaignFilter } from "@/lib/published";
import { getHomepageContent } from "@/lib/homepage";
import { getPublicSiteSettings } from "@/lib/site-settings";
import { MagazineHome } from "@/components/home/magazine-home";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [home, settings, campaigns, posts, issues, categories] = await Promise.all([
    getHomepageContent(),
    getPublicSiteSettings(),
    prisma.campaign.findMany({
      where: {
        ...publicCampaignFilter(),
        featured: true,
        status: "ACTIVE",
      },
      include: { category: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.post.findMany({
      where: publishedPostFilter(),
      include: { author: true, categories: true },
      orderBy: { publishedAt: "desc" },
      take: 24,
    }),
    prisma.issueTopic.findMany({
      where: { featured: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      take: 14,
    }),
  ]);

  return (
    <MagazineHome
      home={home}
      settings={settings}
      posts={posts}
      campaigns={campaigns}
      issues={issues}
      categories={categories}
    />
  );
}
