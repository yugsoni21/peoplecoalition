import { PrismaClient, PostStatus, CampaignStatus, UserRoleName } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function doc(...paragraphs: string[]) {
  return JSON.stringify({
    type: "doc",
    content: paragraphs.map((text) => ({
      type: "paragraph",
      content: [{ type: "text", text }],
    })),
  });
}

function docWithQuote(body: string, quote: string) {
  return JSON.stringify({
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [{ type: "text", text: body }],
      },
      {
        type: "blockquote",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: quote }],
          },
        ],
      },
    ],
  });
}

const cover = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

async function main() {
  await prisma.contactSubmission.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.campaignResource.deleteMany();
  await prisma.campaignUpdate.deleteMany();
  await prisma.post.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.event.deleteMany();
  await prisma.resourcePage.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.issueTopic.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.campaignCategory.deleteMany();
  await prisma.author.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.homepageSection.deleteMany();
  await prisma.siteSetting.deleteMany();

  const adminRole = await prisma.role.create({
    data: { name: UserRoleName.ADMIN },
  });
  const passwordHash = await bcrypt.hash("DevAdmin!2026", 12);
  await prisma.user.create({
    data: {
      email: "admin@canadianpeople.org",
      passwordHash,
      name: "Site Admin",
      roleId: adminRole.id,
    },
  });

  const author = await prisma.author.create({
    data: {
      name: "Admin",
      slug: "admin",
      bio: null,
    },
  });

  const catPolicy = await prisma.category.create({
    data: {
      name: "Policy",
      slug: "policy",
      description: "Analysis and briefs.",
    },
  });
  const catDemocracy = await prisma.category.create({
    data: { name: "Democracy", slug: "democracy" },
  });
  const catClimate = await prisma.category.create({
    data: { name: "Climate", slug: "climate" },
  });
  const catHousing = await prisma.category.create({
    data: { name: "Housing", slug: "housing" },
  });
  const catWorkers = await prisma.category.create({
    data: { name: "Workers’ rights", slug: "workers-rights" },
  });
  const catHealth = await prisma.category.create({
    data: { name: "Public health", slug: "public-health" },
  });

  const t1 = await prisma.tag.create({ data: { name: "Affordability", slug: "affordability" } });
  const t2 = await prisma.tag.create({ data: { name: "Cities", slug: "cities" } });
  const t3 = await prisma.tag.create({ data: { name: "Parliament", slug: "parliament" } });
  const t4 = await prisma.tag.create({ data: { name: "Care economy", slug: "care-economy" } });

  const cc1 = await prisma.campaignCategory.create({
    data: { name: "Housing", slug: "housing" },
  });
  const cc2 = await prisma.campaignCategory.create({
    data: { name: "Climate", slug: "climate" },
  });
  const cc3 = await prisma.campaignCategory.create({
    data: { name: "Democracy", slug: "democracy" },
  });
  const cc4 = await prisma.campaignCategory.create({
    data: { name: "Workers", slug: "workers" },
  });

  const now = new Date();
  const posts = [
    {
      title: "Renters need stability—not endless uncertainty",
      slug: "renters-need-stability",
      subtitle: "How predictable housing policy helps families plan ahead.",
      excerpt:
        "Long-term affordability starts with transparent rules and stronger tenant protections.",
      content: docWithQuote(
        "Across Canada, renters face steep increases and short notice. Communities thrive when people can put down roots without fearing sudden displacement.",
        "Housing is infrastructure for daily life—not a speculative asset class.",
      ),
      coverImage: cover("1560518883-ce09059eeffa"),
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(now.getTime() - 2 * 86400000),
      featured: true,
      readingTimeMin: 6,
      authorId: author.id,
      categories: { connect: [{ id: catHousing.id }, { id: catPolicy.id }] },
      tags: { connect: [{ id: t1.id }, { id: t2.id }] },
    },
    {
      title: "Public healthcare: protect universality, expand access",
      slug: "public-healthcare-universality",
      subtitle: "Timely care for everyone strengthens the whole country.",
      excerpt:
        "We can modernize delivery while keeping the principle of care based on need, not income.",
      content: doc(
        "Wait times and staffing shortages are real pressures. The answer is investment and coordination—not a shift toward two-tier access that leaves people behind.",
        "This brief outlines practical steps provinces and the federal government can take together.",
      ),
      coverImage: cover("1576091160399-112ba8d25d1d"),
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(now.getTime() - 4 * 86400000),
      trending: true,
      readingTimeMin: 8,
      authorId: author.id,
      categories: { connect: [{ id: catHealth.id }, { id: catPolicy.id }] },
      tags: { connect: [{ id: t4.id }] },
    },
    {
      title: "Democratic reform that puts citizens back in the room",
      slug: "democratic-reform-citizens",
      excerpt:
        "Proportional representation, transparency, and ethics enforcement can renew trust.",
      content: doc(
        "When people see fair processes and accountable leadership, participation grows.",
        "We highlight models that balance local representation with proportionality.",
      ),
      coverImage: cover("1529107381727-8d0113d7b7a8"),
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(now.getTime() - 6 * 86400000),
      readingTimeMin: 7,
      authorId: author.id,
      categories: { connect: [{ id: catDemocracy.id }] },
      tags: { connect: [{ id: t3.id }] },
    },
    {
      title: "Climate resilience starts in neighbourhoods",
      slug: "climate-resilience-neighbourhoods",
      excerpt:
        "Heat, floods, and storms hit streets first—local readiness saves lives.",
      content: doc(
        "Municipal infrastructure—from tree canopy to stormwater—deserves consistent federal-provincial support.",
        "We profile community-led adaptation projects that could scale nationwide.",
      ),
      coverImage: cover("1470071459603-1158efe636ce"),
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(now.getTime() - 8 * 86400000),
      featured: true,
      readingTimeMin: 5,
      authorId: author.id,
      categories: { connect: [{ id: catClimate.id }] },
      tags: { connect: [{ id: t2.id }] },
    },
    {
      title: "Labour protections for the gig and care economies",
      slug: "labour-protections-gig-care",
      excerpt:
        "Fair wages, benefits, and safety shouldn’t depend on how your job is labelled.",
      content: doc(
        "Millions work outside traditional employment categories yet carry enormous responsibility.",
        "This article maps policy pathways that align protections with real working conditions.",
      ),
      coverImage: cover("1521791136064-7986c2920216"),
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(now.getTime() - 10 * 86400000),
      readingTimeMin: 9,
      authorId: author.id,
      categories: { connect: [{ id: catWorkers.id }, { id: catPolicy.id }] },
      tags: { connect: [{ id: t4.id }, { id: t1.id }] },
    },
    {
      title: "Cost of living: targeted relief, structural fairness",
      slug: "cost-of-living-relief",
      excerpt:
        "Short-term supports matter—but so do competition, housing supply, and wages.",
      content: doc(
        "Policymakers can pair immediate assistance with reforms that prevent recurring crises.",
      ),
      coverImage: cover("1554224154-26032ffc0d07"),
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(now.getTime() - 12 * 86400000),
      readingTimeMin: 6,
      authorId: author.id,
      categories: { connect: [{ id: catPolicy.id }] },
      tags: { connect: [{ id: t1.id }] },
    },
    {
      title: "Draft: Toward a national dental care rollout tracker",
      slug: "dental-care-rollout-tracker",
      excerpt: "Internal draft—publish when ready.",
      content: doc("This post will track milestones and community feedback."),
      status: PostStatus.DRAFT,
      publishedAt: null,
      readingTimeMin: 4,
      authorId: author.id,
      categories: { connect: [{ id: catHealth.id }] },
    },
    {
      title: "Scheduled: Annual civic participation report",
      slug: "civic-participation-report",
      excerpt: "Scheduled publish example.",
      content: doc("Full report text will appear here."),
      status: PostStatus.SCHEDULED,
      scheduledFor: new Date(now.getTime() + 86400000),
      publishedAt: null,
      readingTimeMin: 10,
      authorId: author.id,
      categories: { connect: [{ id: catDemocracy.id }] },
      tags: { connect: [{ id: t3.id }] },
    },
  ];

  for (const p of posts) {
    await prisma.post.create({ data: p });
  }

  const c1 = await prisma.campaign.create({
    data: {
      title: "Homes people can actually afford",
      slug: "homes-people-can-afford",
      summary:
        "We’re calling for non-market housing investments and stronger tenant protections in every province.",
      description: doc(
        "Canada’s housing crunch is not inevitable. With coordinated public investment and better zoning, we can stabilize rents and expand co-op and non-profit supply.",
        "Join community partners pushing for practical, evidence-based housing plans.",
      ),
      heroImage: cover("1560518883-ce09059eeffa"),
      ctaText: "Add your voice",
      ctaLink: "/newsletter",
      status: CampaignStatus.ACTIVE,
      categoryId: cc1.id,
      featured: true,
      progressCurrent: 8420,
      progressGoal: 12000,
      progressLabel: "supporters",
      petitionUrl: "https://example.com/petition/housing",
      signupEnabled: true,
    },
  });

  const c2 = await prisma.campaign.create({
    data: {
      title: "Cooler, safer summers for all",
      slug: "cooler-safer-summers",
      summary:
        "Heat alerts, cooling centres, and green infrastructure should be standard in every community.",
      description: doc(
        "Climate impacts land hardest on seniors, outdoor workers, and people without reliable shelter.",
        "This campaign supports municipal heat plans backed by federal adaptation funding.",
      ),
      heroImage: cover("1504384308090-c54be3855836"),
      ctaText: "Support the plan",
      ctaLink: "/donate",
      status: CampaignStatus.ACTIVE,
      categoryId: cc2.id,
      featured: true,
      progressCurrent: 5100,
      progressGoal: 8000,
      progressLabel: "backers",
      externalAction: "https://example.com/action/climate",
      signupEnabled: true,
    },
  });

  await prisma.campaign.create({
    data: {
      title: "Ethics and transparency in public office",
      slug: "ethics-transparency-public-office",
      summary:
        "Strengthen oversight, close loopholes, and make lobbying visible to the public.",
      description: doc(
        "Trust in institutions depends on clear rules and independent enforcement.",
      ),
      heroImage: cover("1529107381727-8d0113d7b7a8"),
      ctaText: "Read the platform",
      ctaLink: "/blog",
      status: CampaignStatus.ACTIVE,
      categoryId: cc3.id,
      featured: true,
      signupEnabled: false,
    },
  });

  await prisma.campaign.create({
    data: {
      title: "Fair schedules, fair pay",
      slug: "fair-schedules-fair-pay",
      summary:
        "Retail and care workers deserve predictable hours and paid sick days.",
      description: doc(
        "We’re organizing alongside unions and community groups to update provincial employment standards.",
      ),
      heroImage: cover("1521791136064-7986c2920216"),
      ctaText: "Get updates",
      ctaLink: "/newsletter",
      status: CampaignStatus.COMPLETED,
      categoryId: cc4.id,
      featured: false,
      signupEnabled: true,
    },
  });

  await prisma.campaignUpdate.createMany({
    data: [
      {
        campaignId: c1.id,
        title: "1,000 voices in the first week",
        body: "Thank you to everyone who shared their housing story. We’re briefing elected officials next month.",
        sortOrder: 0,
      },
      {
        campaignId: c1.id,
        title: "Town halls announced",
        body: "Join us online or in person in Halifax, Winnipeg, and Vancouver.",
        sortOrder: 1,
      },
    ],
  });

  await prisma.campaignResource.create({
    data: {
      campaignId: c2.id,
      title: "Heat readiness checklist (PDF)",
      url: "https://example.com/resources/heat-checklist.pdf",
      fileType: "application/pdf",
      sortOrder: 0,
    },
  });

  const issues = [
    { name: "Housing", slug: "housing", description: "Stable, affordable homes.", sortOrder: 0, icon: "Home" },
    { name: "Climate", slug: "climate", description: "Resilience and clean jobs.", sortOrder: 1, icon: "Leaf" },
    { name: "Democracy", slug: "democracy", description: "Ethics, access, representation.", sortOrder: 2, icon: "Landmark" },
    { name: "Workers’ rights", slug: "workers-rights", description: "Fair pay and safe work.", sortOrder: 3, icon: "HardHat" },
    { name: "Affordability", slug: "affordability", description: "Cost of living that matches incomes.", sortOrder: 4, icon: "Wallet" },
    { name: "Public services", slug: "public-services", description: "Healthcare, transit, schools.", sortOrder: 5, icon: "HeartPulse" },
    { name: "Justice", slug: "justice", description: "Equity and accountability.", sortOrder: 6, icon: "Scale" },
  ];
  for (const i of issues) {
    await prisma.issueTopic.create({ data: i });
  }

  await prisma.siteSetting.createMany({
    data: [
      {
        key: "public_brand",
        value: JSON.stringify({
          organizationName: "People’s Coalition of Canada",
          tagline: "People-powered change from coast to coast to coast.",
          donationUrl: "/donate",
        }),
      },
      {
        key: "public_contact",
        value: JSON.stringify({
          contactEmail: "hello@canadianpeople.org",
          footerNote:
            "Charitable registration information can be added here when applicable.",
        }),
      },
      {
        key: "public_social",
        value: JSON.stringify({
          twitter: "https://twitter.com",
          facebook: "https://facebook.com",
          youtube: "https://youtube.com",
        }),
      },
      {
        key: "public_stats",
        value: JSON.stringify({
          campaigns: 48,
          communities: 120,
          articles: 210,
          voices: 15000,
        }),
      },
      {
        key: "public_cta",
        value: JSON.stringify({
          label: "Explore campaigns",
          href: "/campaigns",
        }),
      },
      {
        key: "seo_default",
        value: JSON.stringify({
          title: "People’s Coalition of Canada",
          description:
            "Advocacy, research, and campaigns for a fairer Canada.",
        }),
      },
    ],
  });

  await prisma.homepageSection.createMany({
    data: [
      {
        key: "hero",
        value: JSON.stringify({
          headline: "Canada works best when communities lead.",
          subtext:
            "We connect research, storytelling, and action so everyday people can shape policy—from housing and healthcare to climate and democracy.",
          primaryCta: { label: "Explore campaigns", href: "/campaigns" },
          secondaryCta: { label: "Read latest posts", href: "/blog" },
        }),
      },
      {
        key: "movement",
        value: JSON.stringify({
          title: "About the movement",
          body: "We are organizers, researchers, and neighbours building non-partisan public interest power—grounded in evidence and rooted in community.",
          image: cover("1529156069898-49953e39f3ab"),
        }),
      },
      {
        key: "quote",
        value: JSON.stringify({
          text: "Democracy is not a spectator sport. When people organize with clarity and care, institutions listen.",
          attribution: "Coalition volunteer, Thunder Bay",
        }),
      },
    ],
  });

  await prisma.teamMember.createMany({
    data: [
      { name: "Alex Roy", role: "Executive Director", sortOrder: 0 },
      { name: "Priya Natarajan", role: "Campaigns Lead", sortOrder: 1 },
      { name: "Chris Dubois", role: "Editorial Director", sortOrder: 2 },
    ],
  });

  await prisma.event.create({
    data: {
      title: "National Housing Forum (online)",
      slug: "national-housing-forum",
      summary: "Panel on non-market housing with municipal and tenant leaders.",
      startsAt: new Date(now.getTime() + 14 * 86400000),
      location: "Online",
      virtualUrl: "https://example.com/events/housing-forum",
      image: cover("1560518883-ce09059eeffa"),
      published: true,
    },
  });

  await prisma.resourcePage.createMany({
    data: [
      {
        title: "Tenant rights quick guide",
        slug: "tenant-rights-guide",
        description: "Plain-language overview across provinces (sample).",
        fileUrl: "https://example.com/resources/tenant-guide.pdf",
        fileType: "application/pdf",
        sortOrder: 0,
      },
      {
        title: "Heat safety poster",
        slug: "heat-safety-poster",
        description: "Printable community poster.",
        fileUrl: "https://example.com/resources/heat-poster.pdf",
        fileType: "application/pdf",
        sortOrder: 1,
      },
    ],
  });

  await prisma.newsletterSubscriber.create({
    data: { email: "demo.subscriber@example.com", source: "seed" },
  });

  console.log("Seed complete.");
  console.log("Admin: admin@canadianpeople.org / DevAdmin!2026");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
