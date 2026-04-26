"use client";

import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type PostCardProps = {
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  publishedAt: Date | null;
  readingTimeMin: number;
  authorName: string;
  categories: { name: string; slug: string }[];
  featured?: boolean;
};

export function PostCard({
  title,
  slug,
  excerpt,
  coverImage,
  publishedAt,
  readingTimeMin,
  authorName,
  categories,
  featured,
}: PostCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4 }}
      className="h-full"
    >
      <Link href={`/blog/${slug}`} className="group block h-full">
        <Card className="h-full overflow-hidden border-[var(--border)] transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="relative aspect-[16/10] overflow-hidden bg-[var(--muted)]">
          {coverImage ? (
            <Image
              src={coverImage}
              alt=""
              fill
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
              sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
            />
          ) : null}
          {featured ? (
            <span className="absolute left-3 top-3">
              <Badge variant="accent">Featured</Badge>
            </span>
          ) : null}
        </div>
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-2">
            {categories.slice(0, 2).map((c) => (
              <Badge key={c.slug} variant="outline">
                {c.name}
              </Badge>
            ))}
          </div>
          <h3 className="mt-3 font-display text-xl font-semibold leading-snug tracking-tight group-hover:text-[var(--accent)]">
            {title}
          </h3>
          {excerpt ? (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
              {excerpt}
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted-foreground)]">
            {publishedAt ? (
              <time dateTime={publishedAt.toISOString()}>
                {format(publishedAt, "MMM d, yyyy")}
              </time>
            ) : null}
            <span aria-hidden>·</span>
            <span>{authorName}</span>
            <span aria-hidden>·</span>
            <span>{readingTimeMin} min read</span>
          </div>
        </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
