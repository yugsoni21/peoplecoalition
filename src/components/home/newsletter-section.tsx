"use client";

import { NewsletterInlineForm } from "@/components/site/newsletter-inline-form";

export function NewsletterSection() {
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
        <div className="mx-auto mt-8 max-w-md text-left">
          <NewsletterInlineForm
            source="homepage"
            submitLabel="Subscribe"
            className="flex max-w-md flex-col gap-3 sm:flex-row sm:items-end"
            subscribedText="You have already signed up for the newsletter."
          />
        </div>
        <p className="mt-4 text-xs text-[var(--muted-foreground)]">
          We use your email only for updates from the coalition. Read our{" "}
          <a href="/privacy" className="underline underline-offset-2">
            privacy policy
          </a>
          .
        </p>
      </div>
    </section>
  );
}
