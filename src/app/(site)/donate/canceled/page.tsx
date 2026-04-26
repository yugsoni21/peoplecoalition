import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function DonateCanceledPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Checkout canceled</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">
        No charge was made. You can return to the donate page anytime to try again.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild className="rounded-none" variant="accent">
          <Link href="/donate">Try again</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-none">
          <Link href="/">Home</Link>
        </Button>
      </div>
    </div>
  );
}
