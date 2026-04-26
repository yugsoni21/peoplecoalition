"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function CampaignCard({
  title,
  slug,
  summary,
  heroImage,
  categoryName,
  ctaText,
  featured,
}: {
  title: string;
  slug: string;
  summary: string;
  heroImage: string | null;
  categoryName: string | null;
  ctaText: string;
  featured?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
    >
      <Card className="flex h-full flex-col overflow-hidden border-[var(--border)] transition-shadow duration-300 hover:shadow-lg">
      <Link href={`/campaigns/${slug}`} className="group block">
        <div className="relative aspect-[16/9] overflow-hidden bg-[var(--muted)]">
          {heroImage ? (
            <Image
              src={heroImage}
              alt=""
              fill
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
              sizes="(max-width:768px) 100vw, 33vw"
            />
          ) : null}
          {featured ? (
            <span className="absolute left-3 top-3">
              <Badge variant="accent">Featured</Badge>
            </span>
          ) : null}
        </div>
      </Link>
      <CardContent className="flex flex-1 flex-col p-6">
        {categoryName ? (
          <Badge variant="outline" className="w-fit">
            {categoryName}
          </Badge>
        ) : null}
        <Link href={`/campaigns/${slug}`}>
          <h3 className="mt-3 font-display text-xl font-semibold tracking-tight group-hover:text-[var(--accent)]">
            {title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
          {summary.length > 200 ? `${summary.slice(0, 200)}…` : summary}
        </p>
        <Button
          asChild
          variant="secondary"
          className="mt-6 w-full rounded-full sm:w-auto"
        >
          <Link href={`/campaigns/${slug}`}>{ctaText}</Link>
        </Button>
      </CardContent>
      </Card>
    </motion.div>
  );
}
