"use client";

import { ExternalLink, Link2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/utils";

export function SocialShare({
  url,
  title,
}: {
  url: string;
  title: string;
}) {
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  const links = [
    {
      name: "Share on X",
      href: `https://twitter.com/intent/tweet?url=${encoded}&text=${text}`,
      Icon: Send,
    },
    {
      name: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
      Icon: ExternalLink,
    },
    {
      name: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`,
      Icon: ExternalLink,
    },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2">
      {links.map(({ name, href, Icon }) => (
        <Button key={name} asChild variant="outline" size="sm" className="rounded-full">
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name}>
            <Icon className="h-4 w-4" />
          </a>
        </Button>
      ))}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="rounded-full"
        aria-label="Copy link"
        onClick={() => {
          void navigator.clipboard.writeText(url);
        }}
      >
        <Link2 className="h-4 w-4" />
      </Button>
      <span className="sr-only">{siteConfig.url}</span>
    </div>
  );
}
