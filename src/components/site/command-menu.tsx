"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

type PostHit = { slug: string; title: string };
type CampaignHit = { slug: string; title: string };

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [posts, setPosts] = useState<PostHit[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignHit[]>([]);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        ) {
          if (e.key === "/") return;
        }
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, []);

  const runSearch = useCallback(async (term: string) => {
    if (term.trim().length < 2) {
      setPosts([]);
      setCampaigns([]);
      return;
    }
    const res = await fetch(
      `/api/search?q=${encodeURIComponent(term.trim())}`,
    );
    if (!res.ok) return;
    const data = (await res.json()) as {
      posts: PostHit[];
      campaigns: CampaignHit[];
    };
    setPosts(data.posts);
    setCampaigns(data.campaigns);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => runSearch(q), 200);
    return () => clearTimeout(t);
  }, [q, runSearch]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="hidden h-9 gap-2 rounded-full border-[var(--border)] text-[var(--muted-foreground)] md:inline-flex"
        onClick={() => setOpen(true)}
      >
        <Search className="h-4 w-4" />
        Search
        <kbd className="pointer-events-none hidden rounded border border-[var(--border)] bg-[var(--muted)] px-1.5 font-mono text-[10px] font-medium lg:inline">
          ⌘K
        </kbd>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="rounded-full md:hidden"
        aria-label="Open search"
        onClick={() => setOpen(true)}
      >
        <Search className="h-5 w-5" />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Search posts and campaigns…"
          value={q}
          onValueChange={setQ}
        />
        <CommandList>
          <CommandEmpty>No results yet. Keep typing…</CommandEmpty>
          {campaigns.length > 0 ? (
            <CommandGroup heading="Campaigns">
              {campaigns.map((c) => (
                <CommandItem
                  key={c.slug}
                  onSelect={() => {
                    setOpen(false);
                    router.push(`/campaigns/${c.slug}`);
                  }}
                >
                  {c.title}
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}
          {posts.length > 0 ? (
            <CommandGroup heading="Posts">
              {posts.map((p) => (
                <CommandItem
                  key={p.slug}
                  onSelect={() => {
                    setOpen(false);
                    router.push(`/blog/${p.slug}`);
                  }}
                >
                  {p.title}
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}
        </CommandList>
      </CommandDialog>
    </>
  );
}
