import Link from "next/link";
import Image from "next/image";
import { CampaignCard } from "@/components/campaigns/campaign-card";
import { Button } from "@/components/ui/button";
import { MagazineSubscribeBlock } from "@/components/home/magazine-subscribe-block";
import { ResilientFillImage } from "@/components/site/resilient-image";
import type { HeroSection, MovementSection, QuoteSection } from "@/lib/homepage";
import type { PublicSiteSettings } from "@/lib/site-settings";
import { magazinePlaceholderSrc } from "@/lib/magazine-placeholders";
import { plainTextFromTiptapJson } from "@/lib/reading-time";

type Post = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  publishedAt: Date | null;
  readingTimeMin: number;
  author: { name: string };
  categories: { name: string; slug: string }[];
};

type Campaign = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  heroImage: string | null;
  ctaText: string;
  featured: boolean;
  category: { name: string } | null;
};

type Issue = {
  id: string;
  name: string;
  description: string | null;
  slug: string;
  linkUrl: string | null;
};
type Category = { name: string; slug: string };

function fmtMonthYear(d: Date | null) {
  if (!d) return new Intl.DateTimeFormat("en-CA", { month: "long", year: "numeric" }).format(new Date());
  return new Intl.DateTimeFormat("en-CA", { month: "long", year: "numeric" }).format(d);
}

function fmtShort(d: Date | null) {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-CA", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

function coverSrc(post: Post | undefined, seed: number): string {
  if (post?.coverImage) return post.coverImage;
  return magazinePlaceholderSrc(seed);
}

function excerptClamp(text: string | null, max = 160): string {
  if (!text) return "";
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

/** First ~max chars of article body when excerpt is empty (unique per post). */
function teaserFromContentJson(content: string, max: number): string {
  const plain = plainTextFromTiptapJson(content).replace(/\s+/g, " ").trim();
  if (!plain) return "";
  if (plain.length <= max) return plain;
  return `${plain.slice(0, max - 1)}…`;
}

/** Staff pick card blurb: never reuse the hero deck for every card. */
function staffPickBlurb(p: Post): string {
  const fromExcerpt = excerptClamp(p.excerpt, 160);
  if (fromExcerpt) return fromExcerpt;
  const fromSubtitle = excerptClamp(p.subtitle, 160);
  if (fromSubtitle) return fromSubtitle;
  const fromBody = teaserFromContentJson(p.content, 140);
  if (fromBody) return fromBody;
  const cats = p.categories.map((c) => c.name).join(", ");
  const date = fmtShort(p.publishedAt);
  const parts: string[] = [];
  if (cats) parts.push(cats);
  if (date) parts.push(date);
  parts.push(`${p.readingTimeMin} minute read`);
  return parts.join(". ") + ".";
}

const shell = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export function MagazineHome({
  home,
  settings,
  posts,
  campaigns,
  issues,
  categories,
}: {
  home: { hero: HeroSection; movement: MovementSection; quote: QuoteSection };
  settings: PublicSiteSettings;
  posts: Post[];
  campaigns: Campaign[];
  issues: Issue[];
  categories: Category[];
}) {
  const heroPost = posts[0];
  const headlineCategory = heroPost?.categories[0]?.name ?? "Goal Setting";
  const headlineTitle = heroPost?.title ?? home.hero.headline;
  const headlineExcerpt = heroPost?.excerpt ?? home.hero.subtext;
  const headlineHref = heroPost ? `/blog/${heroPost.slug}` : home.hero.primaryCta.href;

  const headlinesMain = posts.length > 1 ? posts[1]! : posts[0];
  const sidebarPosts = posts.filter((p) => p.id !== headlinesMain?.id).slice(0, 4);
  const topicsSpotlightPost = posts[3] ?? posts[0];
  const keepReading = posts.slice(4, 10);
  const featuredCol = posts.filter((_, i) => i % 2 === 0).slice(0, 4);
  const recentCol = posts.filter((_, i) => i % 2 === 1).slice(0, 4);
  const staffPicks = posts.slice(0, 5);
  const campaignRow = campaigns.slice(0, 3);
  const solutionsCampaign = campaigns[0];
  const topicLead = categories[0]?.name ?? "Goal Setting";
  const issueLinks = issues.slice(0, 4);
  const focusCampaigns = campaigns.slice(0, 2);

  return (
    <div className="bg-[var(--background)]">
      {/* Hero — lime lead story + newsletter (Ohio Stage split) */}
      <section className="ambient-card border-b border-[var(--border)]">
        <div className="grid md:grid-cols-2 md:items-stretch">
          <div className="flex flex-col justify-center bg-[var(--lime)] px-6 py-12 md:px-10 md:py-16 lg:px-14 lg:py-20">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--foreground)]/70">{headlineCategory}</p>
            <h1 className="mt-4 font-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-[3.1rem]">
              {headlineTitle}
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-[1.65] text-[var(--foreground)]/80 md:text-base">{headlineExcerpt}</p>
            <div className="mt-8">
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-md border-[var(--foreground)] bg-transparent px-8 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground)] hover:bg-[var(--foreground)]/10"
              >
                <Link href={headlineHref}>Read more</Link>
              </Button>
            </div>
          </div>
          <MagazineSubscribeBlock
            eyebrow="Newsletter"
            title="Get weekly moments, delivered straight to your inbox every Sunday."
            description=""
            source="magazine-ohio-hero"
            variant="ohio-split-hero"
            submitLabel="Subscribe"
          />
        </div>
      </section>

      {/* Top headlines */}
      <section className="border-b border-[var(--border)] bg-[var(--background)] py-14 md:py-16">
        <div className={shell}>
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border)] pb-5">
            <h2 className="font-display text-[1.65rem] font-semibold tracking-tight md:text-[1.85rem]">
              Top headlines for {fmtMonthYear(headlinesMain?.publishedAt ?? null)}
            </h2>
          </div>

          <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-14">
            {headlinesMain ? (
              <article className="lg:col-span-8">
                <Link href={`/blog/${headlinesMain.slug}`} className="group -m-2 block rounded-xl p-2 soft-lift">
                  <div className="relative aspect-[16/10] overflow-hidden bg-[var(--muted)]">
                    <Image
                      src={coverSrc(headlinesMain, 1)}
                      alt=""
                      fill
                      className="object-cover transition duration-500 group-hover:scale-[1.02]"
                      sizes="(max-width:1024px) 100vw, 66vw"
                    />
                  </div>
                  <div className="mt-5">
                    <p className="text-[13px] text-[var(--muted-foreground)]">
                      {headlinesMain.categories[0]?.name ?? "Editorial"}, {headlinesMain.readingTimeMin} min read
                    </p>
                    <h3 className="mt-2 font-display text-[1.65rem] font-semibold leading-snug tracking-tight group-hover:text-[var(--accent)] md:text-3xl">
                      {headlinesMain.title}
                    </h3>
                  </div>
                </Link>
              </article>
            ) : null}

            <div className="space-y-10 lg:col-span-4">
              <div className="ambient-card soft-lift border border-[var(--border)] bg-[var(--lime)]/90 p-6 md:p-7 dark:bg-[var(--lime)]">
                <h3 className="font-display text-lg font-semibold tracking-tight">Membership and the free newsletter</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[var(--foreground)]/80">
                  Essentials delivered every Sunday so you stay inspired for the week ahead.
                </p>
                <Button
                  asChild
                  className="mt-6 h-11 w-full rounded-md border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] text-xs font-semibold uppercase tracking-[0.1em] hover:opacity-90"
                  variant="default"
                >
                  <Link href="/newsletter">Subscribe</Link>
                </Button>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">Partner content</p>
                <ul className="mt-5 space-y-6">
                  {sidebarPosts.map((p) => (
                    <li key={p.id} className="border-b border-[var(--border)] pb-6 last:border-0 last:pb-0">
                      <Link href={`/blog/${p.slug}`} className="group flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap gap-1.5">
                            {p.categories.slice(0, 2).map((c) => (
                              <span
                                key={c.slug}
                                className="rounded-full bg-[var(--lime)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--foreground)] dark:bg-[var(--lime)]"
                              >
                                {c.name}
                              </span>
                            ))}
                          </div>
                          <p className="mt-2 font-display text-[15px] font-semibold leading-snug tracking-tight group-hover:text-[var(--accent)] md:text-base">
                            {p.title}
                          </p>
                        </div>
                        <span className="mt-1 shrink-0 text-[var(--accent)]" aria-hidden>
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Staff picks — vertical editorial list */}
      <section className="border-b border-[var(--border)] bg-[var(--card)] py-12 md:py-14">
        <div className={shell}>
          <h2 className="font-display text-[1.65rem] font-semibold tracking-tight md:text-[1.85rem]">Staff picks</h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {staffPicks.length > 0 ? (
                <div className="space-y-1">
                  {staffPicks.map((p) => (
                    <article key={p.id} className="soft-lift rounded-xl border-b border-[var(--border)] px-3 py-7 first:pt-0 last:border-b-0">
                      <div className="flex flex-wrap gap-2">
                        {p.categories.slice(0, 2).map((c) => (
                          <span
                            key={c.slug}
                            className="rounded-full bg-[var(--lime)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--foreground)]"
                          >
                            {c.name}
                          </span>
                        ))}
                      </div>
                      <h3 className="mt-3 font-display text-xl font-semibold leading-snug tracking-tight">
                        <Link href={`/blog/${p.slug}`} className="hover:text-[var(--accent)]">
                          {p.title}
                        </Link>
                      </h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted-foreground)]">{staffPickBlurb(p)}</p>
                      <Link
                        href={`/blog/${p.slug}`}
                        className="mt-3 inline-block text-sm font-semibold text-[var(--topic-highlight)] underline-offset-4 hover:underline"
                      >
                        Read more
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
                  <p className="font-display text-xl font-semibold tracking-tight">New stories coming soon</p>
                  <p className="mt-2 text-[var(--muted-foreground)]">
                    We are preparing fresh staff picks. Check back shortly, or browse current campaigns and issues.
                  </p>
                </div>
              )}
            </div>

            <aside className="space-y-5 lg:col-span-4">
              <div className="ambient-card rounded-xl border border-[var(--border)] bg-[var(--lime)]/70 p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">In focus</p>
                <ul className="mt-4 space-y-3">
                  {issueLinks.map((issue) => (
                    <li key={issue.id}>
                      <Link href={`/issues/${issue.slug}`} className="font-medium hover:text-[var(--accent)]">
                        {issue.name}
                      </Link>
                    </li>
                  ))}
                  {issueLinks.length === 0 ? <li className="text-sm text-[var(--muted-foreground)]">Issue pages will appear here.</li> : null}
                </ul>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">Active campaigns</p>
                <ul className="mt-4 space-y-3">
                  {focusCampaigns.map((c) => (
                    <li key={c.id}>
                      <Link href={`/campaigns/${c.slug}`} className="font-medium hover:text-[var(--accent)]">
                        {c.title}
                      </Link>
                    </li>
                  ))}
                  {focusCampaigns.length === 0 ? <li className="text-sm text-[var(--muted-foreground)]">Campaign highlights will appear here.</li> : null}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Topics + spotlight story */}
      <section className="border-b border-[var(--border)] py-14 md:py-16">
        <div className={shell}>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="ambient-card soft-lift rounded-xl bg-[var(--lime)] p-8 md:p-10 lg:col-span-4 dark:bg-[var(--lime)]">
              <h2 className="font-display text-xl font-semibold tracking-tight">Topics</h2>
              <ul className="mt-8 space-y-3">
                {categories.slice(0, 10).map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/categories/${c.slug}`}
                      className="text-[15px] font-medium text-[var(--foreground)] underline-offset-4 hover:underline"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Button asChild variant="link" className="mt-8 h-auto p-0 text-[var(--foreground)] underline-offset-4 hover:underline">
                <Link href="/blog">All topics →</Link>
              </Button>
            </div>
            <div className="lg:col-span-8">
              {issues[0] ? (
                <Link
                  href={`/issues/${issues[0].slug}`}
                  className="group relative block aspect-[16/10] overflow-hidden bg-[var(--muted)] md:aspect-[2/1]"
                >
                  <Image
                    src={topicsSpotlightPost ? coverSrc(topicsSpotlightPost, 8) : magazinePlaceholderSrc(8)}
                    alt=""
                    fill
                    className="object-cover transition duration-700 group-hover:scale-[1.02]"
                    sizes="(max-width:1024px) 100vw, 60vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-10">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">{topicLead}</p>
                    <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{issues[0].name}</h3>
                    <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-white/85">{issues[0].description ?? ""}</p>
                    <span className="mt-6 inline-block text-xs font-semibold uppercase tracking-[0.15em] underline-offset-4 group-hover:underline">
                      Read the article
                    </span>
                  </div>
                </Link>
              ) : topicsSpotlightPost ? (
                <Link href={`/blog/${topicsSpotlightPost.slug}`} className="group relative block aspect-[16/10] overflow-hidden bg-[var(--muted)] md:aspect-[2/1]">
                  <Image
                    src={coverSrc(topicsSpotlightPost, 8)}
                    alt=""
                    fill
                    className="object-cover transition duration-700 group-hover:scale-[1.02]"
                    sizes="(max-width:1024px) 100vw, 60vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-10">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">
                      {topicsSpotlightPost.categories[0]?.name ?? topicLead}
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{topicsSpotlightPost.title}</h3>
                    <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-white/85">{excerptClamp(topicsSpotlightPost.excerpt)}</p>
                    <span className="mt-6 inline-block text-xs font-semibold uppercase tracking-[0.15em] underline-offset-4 group-hover:underline">
                      Read the article
                    </span>
                  </div>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Keep reading */}
      <section className="border-b border-[var(--border)] bg-[var(--muted)]/40 py-14 md:py-16">
        <div className={shell}>
          <h2 className="font-display text-[1.65rem] font-semibold tracking-tight md:text-[1.85rem]">Keep Reading</h2>
          <ul className="mt-10 grid gap-10 md:grid-cols-2">
            {keepReading.map((p, i) => (
              <li key={p.id}>
                <Link href={`/blog/${p.slug}`} className="group flex gap-5">
                  <div className="relative h-[5.5rem] w-[7.25rem] shrink-0 overflow-hidden bg-[var(--muted)]">
                    <Image src={coverSrc(p, i + 20)} alt="" fill className="object-cover" sizes="116px" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] text-[var(--muted-foreground)]">
                      Posted by {p.author.name}, {p.readingTimeMin} min read
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold leading-snug tracking-tight group-hover:text-[var(--accent)]">{p.title}</p>
                    <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">{p.categories.map((c) => c.name).join(", ")}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured | Recent */}
      <section className="border-b border-[var(--border)] py-14 md:py-16">
        <div className={shell}>
          <div className="grid gap-14 md:grid-cols-2 md:gap-16">
            <div>
              <h2 className="border-b border-[var(--border)] pb-4 font-display text-xl font-semibold tracking-tight">Featured</h2>
              <ul className="mt-8 space-y-8">
                {featuredCol.map((p, i) => (
                  <li key={p.id}>
                    <Link href={`/blog/${p.slug}`} className="group flex gap-4">
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden bg-[var(--muted)]">
                        <Image src={coverSrc(p, i + 40)} alt="" fill className="object-cover" sizes="80px" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold leading-snug tracking-tight group-hover:text-[var(--accent)]">{p.title}</h3>
                        <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">{p.categories[0]?.name ?? "Editorial"}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="border-b border-[var(--border)] pb-4 font-display text-xl font-semibold tracking-tight">Recent</h2>
              <ul className="mt-8 space-y-8">
                {recentCol.map((p, i) => (
                  <li key={p.id}>
                    <Link href={`/blog/${p.slug}`} className="group flex gap-4">
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden bg-[var(--muted)]">
                        <Image src={coverSrc(p, i + 50)} alt="" fill className="object-cover" sizes="80px" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold leading-snug tracking-tight group-hover:text-[var(--accent)]">{p.title}</h3>
                        <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">{fmtShort(p.publishedAt)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Topics tagline band */}
      <section className="border-b border-[var(--border)] py-16 md:py-20">
        <div className={shell}>
          <h2 className="mx-auto max-w-4xl text-center font-display text-[1.35rem] font-semibold leading-snug tracking-tight text-[var(--foreground)] md:text-2xl">
            Highlighting{" "}
            <span className="text-[var(--topic-highlight)]">Lifestyle</span>,{" "}
            <span className="text-[var(--topic-highlight)]">Travel</span>,{" "}
            <span className="text-[var(--topic-highlight)]">Equity</span>,{" "}
            <span className="text-[var(--topic-highlight)]">Wellness</span>, and how they intersect with our life.{" "}
            <Link href="/blog" className="text-[var(--topic-highlight)] underline-offset-4 hover:underline">
              All topics
            </Link>
          </h2>
        </div>
      </section>

      {/* Membership strip */}
      <section className="border-b border-[var(--border)] bg-[var(--lime)] py-12 md:py-14">
        <div className={shell}>
          <div className="mx-auto max-w-3xl px-6 py-10 text-center md:px-12 md:py-12">
            <h2 className="font-display text-xl font-semibold tracking-tight md:text-2xl">Membership includes the free newsletter</h2>
            <p className="mx-auto mt-3 max-w-lg text-[14px] leading-relaxed text-[var(--foreground)]/80">
              Sunday essentials in your inbox. Donations help keep newsletters free for everyone.
            </p>
            <Button
              asChild
              className="mt-8 h-11 rounded-md border border-[var(--foreground)] bg-[var(--foreground)] px-10 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--background)] hover:opacity-90"
              variant="default"
            >
              <Link href="/newsletter">Subscribe</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Solutions + campaign visual */}
      {solutionsCampaign ? (
        <section className="border-b border-[var(--border)] bg-[var(--card)] py-14 md:py-16">
          <div className={shell}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
              {solutionsCampaign.category?.name ?? "Solutions"}
            </p>
            <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
              <div>
                <h2 className="font-display text-[1.65rem] font-semibold leading-tight tracking-tight md:text-3xl">{solutionsCampaign.title}</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-[var(--muted-foreground)]">{solutionsCampaign.summary}</p>
                <Button asChild variant="outline" className="mt-8 h-11 rounded-none border-[var(--foreground)] text-[var(--foreground)]">
                  <Link href={`/campaigns/${solutionsCampaign.slug}`}>{solutionsCampaign.ctaText || "Learn more"}</Link>
                </Button>
              </div>
              <Link href={`/campaigns/${solutionsCampaign.slug}`} className="relative aspect-[4/3] block overflow-hidden bg-[var(--muted)]">
                {solutionsCampaign.heroImage ? (
                  <Image src={solutionsCampaign.heroImage} alt="" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
                ) : (
                  <Image src={magazinePlaceholderSrc(90)} alt="" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
                )}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {campaignRow.length > 0 ? (
        <section className="border-b border-[var(--border)] py-14 md:py-16">
          <div className={shell}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-[1.65rem] font-semibold tracking-tight md:text-[1.85rem]">Campaigns</h2>
                <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">Live organizing and actions.</p>
              </div>
              <Button asChild variant="outline" className="h-10 rounded-none border-[var(--foreground)] text-xs font-semibold uppercase tracking-[0.08em]">
                <Link href="/campaigns">View all</Link>
              </Button>
            </div>
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              {campaignRow.map((c) => (
                <CampaignCard
                  key={c.id}
                  title={c.title}
                  slug={c.slug}
                  summary={c.summary}
                  heroImage={c.heroImage}
                  categoryName={c.category?.name ?? null}
                  ctaText={c.ctaText}
                  featured={c.featured}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Elevate your inbox */}
      <div className={`${shell} py-14 md:py-16`}>
        <MagazineSubscribeBlock
          eyebrow="Elevate your inbox"
          title="Subscribe now to add some style into your inbox."
          description="Get the latest: posts, exclusive updates, promotions, and partnership news delivered weekly or monthly straight to your inbox."
          source="magazine-ohio-elevate"
          variant="ohio-elevate"
          submitLabel="Subscribe"
        />
      </div>

      {/* Movement + quote */}
      <section className="border-b border-[var(--border)] bg-[var(--muted)]/35 py-16 md:py-20">
        <div className={`${shell} grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16`}>
          <div>
            <h2 className="font-display text-[1.65rem] font-semibold tracking-tight md:text-3xl">{home.movement.title}</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-[var(--muted-foreground)]">{home.movement.body}</p>
            <blockquote className="mt-10 border-l-2 border-[var(--accent)] pl-5 text-[15px] text-[var(--muted-foreground)]">
              “{home.quote.text}”
              <footer className="mt-3 text-[13px]">— {home.quote.attribution}</footer>
            </blockquote>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-[var(--muted)]">
            <ResilientFillImage
              src={home.movement.image}
              fallbackSrc={magazinePlaceholderSrc(120)}
              alt=""
              className="object-cover"
              sizes="(max-width:1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      {/* Donate strip */}
      <section className="bg-[#141512] py-16 text-[#f4f4f0] md:py-20 dark:bg-[#0e0f0c]">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Fund work that puts people first</h2>
          <p className="mt-5 text-lg text-[#a8aaa2]">{settings.tagline}</p>
          <Button asChild size="lg" className="mt-10 h-12 rounded-md bg-[#f9f8f3] px-10 text-[#0a0a0a] hover:bg-white">
            <Link href={settings.donationUrl}>Donate now</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
