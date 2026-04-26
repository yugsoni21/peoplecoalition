"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

type Mode = "light" | "dark" | "system";

const modes: { id: Mode; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

function ThemeSegment({
  className,
  compact,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={cn(
          "flex rounded-full border border-[var(--border)] bg-[var(--muted)]/50 p-1",
          compact ? "h-9 w-[5.5rem]" : "h-10 w-[7.5rem]",
          className,
        )}
        aria-hidden
      />
    );
  }

  const active: Mode = theme === "dark" || theme === "light" ? theme : "system";

  return (
    <div
      className={cn(
        "inline-flex rounded-full border border-[var(--border)] bg-[var(--muted)]/40 p-1 shadow-inner",
        className,
      )}
      role="group"
      aria-label="Color theme"
    >
      {modes.map(({ id, label, icon: Icon }) => {
        const isOn = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            title={label}
            aria-label={`${label} theme`}
            aria-pressed={isOn}
            className={cn(
              "flex flex-1 items-center justify-center rounded-full transition-[transform,colors,box-shadow] duration-150 active:scale-95",
              compact ? "h-7 w-7 min-w-[1.75rem]" : "h-8 min-w-[2.25rem] px-2",
              isOn
                ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm ring-1 ring-[var(--border)]"
                : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]",
            )}
          >
            <Icon className={cn(compact ? "h-3.5 w-3.5" : "h-4 w-4")} strokeWidth={1.75} />
            {!compact ? <span className="sr-only">{label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

/** Header / desktop: labeled for accessibility */
export function ThemeToggle() {
  return <ThemeSegment />;
}

/** Mobile menu: compact icon-only strip */
export function ThemeToggleCompact({ className }: { className?: string }) {
  return <ThemeSegment compact className={className} />;
}
