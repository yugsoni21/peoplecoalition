import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <p className="text-sm uppercase tracking-widest text-[var(--muted-foreground)]">404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-4 text-[var(--muted-foreground)]">The page you requested does not exist or has moved.</p>
      <Button asChild className="mt-8 rounded-full" variant="accent"><Link href="/">Back home</Link></Button>
    </div>
  );
}
