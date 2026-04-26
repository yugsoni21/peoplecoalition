"use client";

import { NewsletterInlineForm } from "@/components/site/newsletter-inline-form";

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  source?: string;
  variant?: "light" | "card" | "ohio-hero" | "ohio-elevate" | "ohio-split-hero";
  submitLabel?: string;
};

export function MagazineSubscribeBlock({
  eyebrow,
  title,
  description,
  source = "magazine-home",
  variant = "light",
  submitLabel = "Join",
}: Props) {
  if (variant === "ohio-split-hero") {
    return (
      <div className="flex h-full min-h-[min(100%,22rem)] flex-col justify-center border-[var(--border)] bg-[var(--card)] p-6 md:border-l md:p-10 lg:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">{eyebrow}</p>
        <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-[var(--foreground)] md:text-2xl">{title}</h2>
        {description ? (
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--muted-foreground)]">{description}</p>
        ) : null}
        <div className="mt-6">
          <NewsletterInlineForm
            source={source}
            submitLabel={submitLabel}
            className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-stretch"
            inputClassName="h-11 rounded-md border-[var(--foreground)] bg-[var(--background)] sm:max-w-none sm:flex-1"
            buttonClassName="h-11 rounded-md bg-[var(--foreground)] text-[var(--background)] hover:opacity-90"
          />
        </div>
        <p className="mt-3 max-w-lg text-xs leading-relaxed text-[var(--muted-foreground)]">
          By subscribing you agree to our{" "}
          <a href="/privacy" className="underline underline-offset-2">
            privacy policy
          </a>
          .
        </p>
      </div>
    );
  }

  if (variant === "ohio-hero") {
    return (
      <div className="border-t border-[var(--border)] pt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">{eyebrow}</p>
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-[var(--foreground)] md:text-[1.75rem]">
          {title}
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--muted-foreground)]">{description}</p>
        <div className="mt-6">
          <NewsletterInlineForm
            source={source}
            submitLabel={submitLabel}
            className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-stretch"
            inputClassName="h-11 rounded-md border-[var(--foreground)] bg-transparent sm:max-w-none sm:flex-1"
            buttonClassName="h-11 rounded-md bg-[var(--foreground)] text-[var(--background)] hover:opacity-90"
          />
        </div>
        <p className="mt-3 max-w-lg text-xs leading-relaxed text-[var(--muted-foreground)]">
          By sending this message, I agree that the data provided may be processed and used for the purpose of sending
          the newsletter. See our{" "}
          <a href="/privacy" className="underline underline-offset-2">
            privacy policy
          </a>
          .
        </p>
      </div>
    );
  }

  if (variant === "ohio-elevate") {
    return (
      <div className="border border-[var(--border)] bg-[var(--card)] px-6 py-10 md:px-12 md:py-14">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
          {eyebrow}
        </p>
        <h2 className="mt-3 text-center font-display text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm text-[var(--muted-foreground)]">{description}</p>
        <div className="mx-auto mt-8 flex max-w-lg justify-center">
          <NewsletterInlineForm
            source={source}
            submitLabel={submitLabel}
            className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-stretch"
            inputClassName="h-11 rounded-md border-[var(--foreground)] bg-transparent sm:max-w-none sm:flex-1"
            buttonClassName="h-11 rounded-md bg-[var(--foreground)] text-[var(--background)] hover:opacity-90"
          />
        </div>
        <p className="mx-auto mt-4 max-w-lg text-center text-xs text-[var(--muted-foreground)]">
          By sending this message, I agree that the data provided may be processed and used for the purpose of sending
          the newsletter.
        </p>
      </div>
    );
  }

  const wrap =
    variant === "card"
      ? "rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 md:p-10"
      : "rounded-2xl bg-[var(--muted)]/80 px-6 py-10 md:px-12 md:py-14";

  return (
    <div className={wrap}>
      <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-center font-display text-2xl font-semibold tracking-tight text-[var(--foreground)] md:text-3xl">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-sm text-[var(--muted-foreground)]">{description}</p>
      <div className="mx-auto mt-8 flex max-w-lg justify-center">
        <NewsletterInlineForm
          source={source}
          submitLabel={submitLabel}
          className="flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-stretch"
        />
      </div>
      <p className="mx-auto mt-4 max-w-lg text-center text-xs text-[var(--muted-foreground)]">
        By subscribing, you agree we may use your email for the newsletter. See our{" "}
        <a href="/privacy" className="underline underline-offset-2">
          privacy policy
        </a>
        .
      </p>
    </div>
  );
}
