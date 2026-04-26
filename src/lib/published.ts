import type { Prisma } from "@prisma/client";

/** Posts visible on the public site (published or schedule elapsed). */
export function publishedPostFilter(): Prisma.PostWhereInput {
  const now = new Date();
  return {
    deletedAt: null,
    OR: [
      { status: "PUBLISHED" },
      {
        status: "SCHEDULED",
        scheduledFor: { lte: now },
      },
    ],
  };
}

/** Campaigns visible publicly (not archived unless we want to show — hide deleted only). */
export function publicCampaignFilter(): Prisma.CampaignWhereInput {
  return {
    deletedAt: null,
    status: { not: "ARCHIVED" },
  };
}
