import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DonateSuccessPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6 lg:px-8">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
        <CheckCircle2 className="h-8 w-8" strokeWidth={1.75} />
      </div>
      <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">Thank you</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">
        Your donation was received. Stripe will email a receipt if you provided an address at checkout.
      </p>
      <Button asChild className="mt-8 rounded-none" variant="default">
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
