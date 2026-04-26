"use client";

import { useActionState } from "react";
import { submitNewsletter } from "@/actions/public-forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial = { ok: false, message: "" };

export function NewsletterSection() {
  const [state, formAction, pending] = useActionState(
    submitNewsletter,
    initial,
  );
  return (
    <section className="border-y border-[var(--border)] bg-[var(--card)] py-20">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-semibold tracking-tight">
          Stay in the loop
        </h2>
        <p className="mt-3 text-[var(--muted-foreground)]">
          One or two emails a month: campaigns to join, new research, and ways
          to take action where you live. Unsubscribe anytime.
        </p>
        <form
          action={formAction}
          className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row sm:items-end"
        >
          <input
            type="text"
            name="company"
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
          />
          <input type="hidden" name="source" value="homepage" />
          <div className="flex-1 text-left">
            <Label htmlFor="news-email" className="sr-only">
              Email
            </Label>
            <Input
              id="news-email"
              name="email"
              type="email"
              required
              placeholder="you@email.com"
              autoComplete="email"
            />
          </div>
          <Button
            type="submit"
            variant="accent"
            className="rounded-full"
            disabled={pending}
          >
            {pending ? "Signing up…" : "Subscribe"}
          </Button>
        </form>
        {state.message ? (
          <p
            className={`mt-4 text-sm ${state.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600"}`}
            role="status"
          >
            {state.message}
          </p>
        ) : (
          <p className="mt-4 text-xs text-[var(--muted-foreground)]">
            We use your email only for updates from the coalition. Read our{" "}
            <a href="/privacy" className="underline underline-offset-2">
              privacy policy
            </a>
            .
          </p>
        )}
      </div>
    </section>
  );
}
