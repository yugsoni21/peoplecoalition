import { prisma } from "@/lib/prisma";

const DEFAULT_SLUG = "admin";

/** Single site author for all posts (admin-managed content). */
export async function getDefaultPostAuthorId() {
  const author = await prisma.author.upsert({
    where: { slug: DEFAULT_SLUG },
    update: { name: "Admin" },
    create: {
      name: "Admin",
      slug: DEFAULT_SLUG,
      bio: null,
    },
  });
  return author.id;
}
