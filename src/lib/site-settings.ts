import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/utils";

export type PublicSiteSettings = {
  organizationName: string;
  tagline: string;
  logoUrl: string | null;
  donationUrl: string;
  newsletterProviderNotes: string;
  contactEmail: string;
  social: {
    twitter?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
    bluesky?: string;
  };
  footerNote: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  stats: {
    campaigns: number;
    communities: number;
    articles: number;
    voices: number;
  };
};

const defaults: PublicSiteSettings = {
  organizationName: siteConfig.name,
  tagline: "People-powered change from coast to coast to coast.",
  logoUrl: null,
  donationUrl: "/donate",
  newsletterProviderNotes: "",
  contactEmail: "hello@canadianpeople.org",
  social: {
    twitter: "https://twitter.com",
    facebook: "https://facebook.com",
  },
  footerNote:
    "We respect your privacy. Together we can build a fairer Canada.",
  primaryCtaLabel: "Take action",
  primaryCtaHref: "/campaigns",
  stats: {
    campaigns: 48,
    communities: 120,
    articles: 210,
    voices: 15000,
  },
};

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  let rows:
    | {
        key: string;
        value: string;
      }[]
    | undefined;
  try {
    rows = await prisma.siteSetting.findMany({
      where: {
        key: {
          in: [
            "public_brand",
            "public_contact",
            "public_social",
            "public_stats",
            "public_cta",
          ],
        },
      },
    });
  } catch {
    return defaults;
  }
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  const brand = parseJson<Partial<PublicSiteSettings>>(
    map.public_brand,
    {},
  );
  const contact = parseJson<{ contactEmail?: string; footerNote?: string }>(
    map.public_contact,
    {},
  );
  const social = parseJson<PublicSiteSettings["social"]>(
    map.public_social,
    {},
  );
  const stats = parseJson<Partial<PublicSiteSettings["stats"]>>(
    map.public_stats,
    {},
  );
  const cta = parseJson<{ label?: string; href?: string }>(
    map.public_cta,
    {},
  );

  return {
    ...defaults,
    ...brand,
    contactEmail: contact.contactEmail ?? defaults.contactEmail,
    footerNote: contact.footerNote ?? defaults.footerNote,
    social: { ...defaults.social, ...social },
    stats: { ...defaults.stats, ...stats },
    primaryCtaLabel: cta.label ?? defaults.primaryCtaLabel,
    primaryCtaHref: cta.href ?? defaults.primaryCtaHref,
  };
}
