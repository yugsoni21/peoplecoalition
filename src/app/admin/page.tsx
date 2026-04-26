import Link from "next/link";
import { Calendar, FileText, Mail, Megaphone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

function pctChange(current: number, previous: number): { text: string; positive: boolean } | null {
  if (previous === 0 && current === 0) return null;
  if (previous === 0) return { text: "new this period", positive: true };
  const raw = ((current - previous) / previous) * 100;
  const rounded = Math.round(raw);
  return { text: `${rounded >= 0 ? "+" : ""}${rounded}% vs prior week`, positive: rounded >= 0 };
}

const statAccent = [
  { iconWrap: "bg-sky-100 text-sky-700 group-hover:bg-sky-200/80" },
  { iconWrap: "bg-violet-100 text-violet-700 group-hover:bg-violet-200/80" },
  { iconWrap: "bg-emerald-100 text-emerald-700 group-hover:bg-emerald-200/80" },
  { iconWrap: "bg-amber-100 text-amber-800 group-hover:bg-amber-200/80" },
] as const;

export default async function AdminDashboardPage() {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 86_400_000);

  const [
    totalPosts,
    publishedPosts,
    draftPosts,
    scheduledPosts,
    featuredPosts,
    trendingPosts,
    postsThisWeek,
    postsPrevWeek,
    totalCampaigns,
    activeCampaigns,
    newsletterCount,
    newSubscribersWeek,
    newSubscribersPrevWeek,
    mediaCount,
    postCategoryCount,
    tagCount,
    campaignCategoryCount,
    topPostCategories,
  ] = await Promise.all([
    prisma.post.count({ where: { deletedAt: null } }),
    prisma.post.count({ where: { deletedAt: null, status: "PUBLISHED" } }),
    prisma.post.count({ where: { deletedAt: null, status: "DRAFT" } }),
    prisma.post.count({ where: { deletedAt: null, status: "SCHEDULED" } }),
    prisma.post.count({ where: { deletedAt: null, featured: true } }),
    prisma.post.count({ where: { deletedAt: null, trending: true } }),
    prisma.post.count({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        publishedAt: { gte: weekAgo },
      },
    }),
    prisma.post.count({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        publishedAt: { gte: twoWeeksAgo, lt: weekAgo },
      },
    }),
    prisma.campaign.count({ where: { deletedAt: null } }),
    prisma.campaign.count({ where: { deletedAt: null, status: "ACTIVE" } }),
    prisma.newsletterSubscriber.count(),
    prisma.newsletterSubscriber.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.newsletterSubscriber.count({
      where: { createdAt: { gte: twoWeeksAgo, lt: weekAgo } },
    }),
    prisma.mediaAsset.count(),
    prisma.category.count(),
    prisma.tag.count(),
    prisma.campaignCategory.count(),
    prisma.category.findMany({
      take: 12,
      include: {
        _count: {
          select: { posts: { where: { deletedAt: null, status: "PUBLISHED" } } },
        },
      },
    }),
  ]);

  const sortedCats = [...topPostCategories].sort((a, b) => b._count.posts - a._count.posts);
  const top5 = sortedCats.slice(0, 5);
  const maxPosts = Math.max(1, ...top5.map((c) => c._count.posts));

  const publishTrend = pctChange(postsThisWeek, postsPrevWeek);
  const subTrend = pctChange(newSubscribersWeek, newSubscribersPrevWeek);

  const primaryStats = [
    {
      label: "Published posts",
      value: publishedPosts,
      hint: `${postsThisWeek} in last 7 days`,
      trend: publishTrend,
      icon: FileText,
    },
    {
      label: "Active campaigns",
      value: activeCampaigns,
      hint: `${totalCampaigns} total`,
      trend: null,
      icon: Megaphone,
    },
    {
      label: "Newsletter subscribers",
      value: newsletterCount,
      hint: `${newSubscribersWeek} new this week`,
      trend: subTrend,
      icon: Mail,
    },
    {
      label: "Scheduled posts",
      value: scheduledPosts,
      hint: "Publishing queue",
      trend: null,
      icon: Calendar,
    },
  ] as const;

  const secondaryStats = [
    ["Draft posts", draftPosts],
    ["Featured posts", featuredPosts],
    ["Trending posts", trendingPosts],
    ["Media files", mediaCount],
    ["Post categories", postCategoryCount],
    ["Tags", tagCount],
    ["Campaign categories", campaignCategoryCount],
  ] as const;

  const cardClass =
    "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-900/5 ring-1 ring-slate-900/[0.04]";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">Overview</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Dashboard</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
            Editorial health, audience signals, and quick paths into the CMS.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 font-semibold text-white shadow-md shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500"
          >
            <Link href="/admin/posts/new">New post</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="rounded-xl border-slate-300 bg-white font-medium text-slate-800 hover:bg-slate-50"
          >
            <Link href="/admin/campaigns/new">New campaign</Link>
          </Button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryStats.map(({ label, value, hint, trend, icon: Icon }, i) => (
          <div
            key={label}
            className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/5 ring-1 ring-slate-900/[0.04] transition-shadow hover:shadow-md`}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${statAccent[i]?.iconWrap ?? "bg-slate-100 text-slate-600"}`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight text-slate-900">
              {value.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">{hint}</p>
            {trend ? (
              <p className={`mt-2 text-xs font-semibold ${trend.positive ? "text-emerald-600" : "text-amber-600"}`}>
                {trend.text}
              </p>
            ) : null}
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-12">
        <div className={`${cardClass} lg:col-span-5`}>
          <h2 className="font-display text-xl font-semibold tracking-tight text-slate-900">Content mix</h2>
          <p className="mt-1 text-sm text-slate-600">Counts across posts, taxonomy, and library.</p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {secondaryStats.map(([label, value]) => (
              <li
                key={label}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
              >
                <span className="text-slate-600">{label}</span>
                <span className="font-semibold tabular-nums text-slate-900">{value.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${cardClass} lg:col-span-7`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold tracking-tight text-slate-900">Top post categories</h2>
            <Link
              href="/admin/categories"
              className="text-sm font-semibold text-indigo-600 underline-offset-2 hover:text-indigo-700 hover:underline"
            >
              Manage taxonomy →
            </Link>
          </div>
          <p className="mt-1 text-sm text-slate-600">Published posts per category (bars scale to the largest bucket).</p>
          {top5.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No categories yet.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {top5.map((c) => (
                <li key={c.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-900">{c.name}</span>
                    <span className="tabular-nums text-slate-500">{c._count.posts}</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-[width] duration-500"
                      style={{ width: `${(c._count.posts / maxPosts) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-12">
        <div className={`${cardClass} lg:col-span-7`}>
          <h2 className="font-display text-xl font-semibold tracking-tight text-slate-900">Quick actions</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              href="/admin/posts/new"
              className="group rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-md"
            >
              <p className="font-semibold text-slate-900">New post</p>
              <p className="mt-0.5 text-sm text-slate-600">Draft or publish editorial</p>
            </Link>
            <Link
              href="/admin/campaigns/new"
              className="group rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-md"
            >
              <p className="font-semibold text-slate-900">New campaign</p>
              <p className="mt-0.5 text-sm text-slate-600">Advocacy landing + CTA</p>
            </Link>
            <Link
              href="/admin/categories"
              className="group rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-md"
            >
              <p className="font-semibold text-slate-900">Taxonomy</p>
              <p className="mt-0.5 text-sm text-slate-600">Categories & tags</p>
            </Link>
            <Link
              href="/admin/subscribers"
              className="group rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-md"
            >
              <p className="font-semibold text-slate-900">Subscribers</p>
              <p className="mt-0.5 text-sm text-slate-600">List & CSV export</p>
            </Link>
            <Link
              href="/admin/issues"
              className="group rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-md"
            >
              <p className="font-semibold text-slate-900">Issues</p>
              <p className="mt-0.5 text-sm text-slate-600">Create and manage issue topics</p>
            </Link>
            <Link
              href="/admin/resources"
              className="group rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-md"
            >
              <p className="font-semibold text-slate-900">Resources</p>
              <p className="mt-0.5 text-sm text-slate-600">Manage downloadable resource links</p>
            </Link>
            <Link
              href="/admin/settings"
              className="group rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-md sm:col-span-2"
            >
              <p className="font-semibold text-slate-900">Site settings</p>
              <p className="mt-0.5 text-sm text-slate-600">Brand & contact defaults</p>
            </Link>
          </div>
        </div>

        <div className={`${cardClass} lg:col-span-5`}>
          <h2 className="font-display text-xl font-semibold tracking-tight text-slate-900">At a glance</h2>
          <div className="mt-5 divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">Total posts (all statuses)</span>
              <span className="font-semibold tabular-nums text-slate-900">{totalPosts}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">Campaigns (all)</span>
              <span className="font-semibold tabular-nums text-slate-900">{totalCampaigns}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">Newsletter list</span>
              <span className="font-semibold tabular-nums text-slate-900">{newsletterCount}</span>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Week-over-week trends compare the last 7 days to the 7 days before that (published posts and new
            subscribers).
          </p>
        </div>
      </section>
    </div>
  );
}
