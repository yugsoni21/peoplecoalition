import Link from "next/link";
import { DonateCheckout } from "@/components/donate/donate-checkout";
import { Button } from "@/components/ui/button";
import { isStripeDonationsConfigured } from "@/lib/stripe-server";

export const dynamic = "force-dynamic";

export default function DonatePage() {
  const stripeReady = isStripeDonationsConfigured();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Support people-powered advocacy</h1>
      <p className="mt-4 text-lg text-[var(--muted-foreground)]">
        Your contribution funds independent research, campaign organizing, and public education.
      </p>

      <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm sm:p-8">
        {stripeReady ? (
          <DonateCheckout />
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-[var(--muted-foreground)]">
              Online donations are not enabled yet. Add{" "}
              <code className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-xs">STRIPE_SECRET_KEY</code> to your
              environment and redeploy. Optionally set{" "}
              <code className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-xs">STRIPE_DONATION_CURRENCY</code>{" "}
              (default <span className="font-medium">cad</span>) and{" "}
              <code className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-xs">STRIPE_WEBHOOK_SECRET</code> for
              webhooks.
            </p>
            <Button asChild variant="outline" className="rounded-none">
              <Link href="/contact">Contact us to give</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
