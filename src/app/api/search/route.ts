import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { publishedPostFilter } from "@/lib/published";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) {
    return NextResponse.json({ posts: [], campaigns: [] });
  }

  const [posts, campaigns] = await Promise.all([
    prisma.post.findMany({
      where: {
        AND: [
          publishedPostFilter(),
          {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { excerpt: { contains: q, mode: "insensitive" } },
            ],
          },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
      },
      take: 8,
      orderBy: { publishedAt: "desc" },
    }),
    prisma.campaign.findMany({
      where: {
        deletedAt: null,
        status: { not: "ARCHIVED" },
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { summary: { contains: q, mode: "insensitive" } },
        ],
      },
      select: { id: true, title: true, slug: true, summary: true },
      take: 6,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({ posts, campaigns });
}
