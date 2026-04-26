import { prisma } from "@/lib/prisma";

export type HeroSection = {
  headline: string;
  subtext: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
};

export type MovementSection = {
  title: string;
  body: string;
  image: string;
};

export type QuoteSection = {
  text: string;
  attribution: string;
};

function parse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getHomepageContent(): Promise<{
  hero: HeroSection;
  movement: MovementSection;
  quote: QuoteSection;
}> {
  const rows = await prisma.homepageSection.findMany({
    where: { key: { in: ["hero", "movement", "quote"] } },
  });
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  return {
    hero: parse(map.hero, {
      headline: "Canada works best when communities lead.",
      subtext:
        "We connect research, storytelling, and action so everyday people can shape policy.",
      primaryCta: { label: "Explore campaigns", href: "/campaigns" },
      secondaryCta: { label: "Read latest posts", href: "/blog" },
    }),
    movement: parse(map.movement, {
      title: "About the movement",
      body: "We are organizers, researchers, and neighbours building public interest power.",
      image:
        "https://images.unsplash.com/photo-1529156069898-49953e39f3ab?auto=format&fit=crop&w=1200&q=80",
    }),
    quote: parse(map.quote, {
      text: "Democracy is not a spectator sport.",
      attribution: "Coalition volunteer",
    }),
  };
}
