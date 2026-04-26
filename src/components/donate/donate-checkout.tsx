"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const PRESETS_CENTS = [
  { label: "$25", cents: 2_500 },
  { label: "$50", cents: 5_000 },
  { label: "$100", cents: 10_000 },
  { label: "$250", cents: 25_000 },
] as const;

function parseCustomAmountToCents(raw: string): number | null {
  const cleaned = raw.replace(/[$,\s]/g, "");
  const n = Number.parseFloat(cleaned);
  if (!Number.isFinite(n) || n < 1) return null;
  return Math.round(n * 100);
}

export function DonateCheckout({ className }: { className?: string }) {
  const [selectedCents, setSelectedCents] = useState<number>(5_000);
  const [custom, setCustom] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [pending, setPending] = useState(false);

  const amountCents = useCustom ? parseCustomAmountToCents(custom) ?? 0 : selectedCents;
  const customInvalid = useCustom && (amountCents < 100 || amountCents > 1_000_000);

  async function startCheckout() {
    if (useCustom) {
      const c = parseCustomAmountToCents(custom);
      if (c === null || c < 100 || c > 1_000_000) {
        toast.error("Enter an amount between $1 and $10,000.");
        return;
      }
    }

    setPending(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountCents }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Could not start checkout.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      toast.error("No checkout URL returned.");
    } catch {
      toast.error("Network error. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={cn("space-y-6", className)}>
      <div>
        <p className="text-sm font-medium text-[var(--foreground)]">Choose an amount (CAD)</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS_CENTS.map(({ label, cents }) => (
            <button
              key={cents}
              type="button"
              onClick={() => {
                setUseCustom(false);
                setSelectedCents(cents);
              }}
              className={cn(
                "rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors",
                !useCustom && selectedCents === cents
                  ? "border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/30 p-4">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="donate-custom"
            checked={useCustom}
            onChange={(e) => setUseCustom(e.target.checked)}
            className="h-4 w-4 rounded border-[var(--border)]"
          />
          <Label htmlFor="donate-custom" className="cursor-pointer text-sm font-medium">
            Custom amount
          </Label>
        </div>
        {useCustom ? (
          <div className="mt-3">
            <Label htmlFor="donate-amount" className="sr-only">
              Amount in dollars
            </Label>
            <Input
              id="donate-amount"
              inputMode="decimal"
              placeholder="e.g. 75.00"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              className={cn("max-w-xs", customInvalid && "border-red-500")}
              aria-invalid={customInvalid}
            />
            {customInvalid ? (
              <p className="mt-1 text-xs text-red-600">Between $1 and $10,000.</p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--muted-foreground)]">
        <p>
          You will complete payment on Stripe’s secure checkout page. We accept major cards. Contributions are
          processed in Canadian dollars unless your bank converts at checkout.
        </p>
      </div>

      <Button
        type="button"
        variant="accent"
        size="lg"
        className="h-12 w-full rounded-none text-sm font-semibold sm:w-auto sm:min-w-[220px]"
        disabled={pending || (useCustom && customInvalid)}
        onClick={() => void startCheckout()}
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Redirecting…
          </>
        ) : (
          "Donate with Stripe"
        )}
      </Button>
    </div>
  );
}
