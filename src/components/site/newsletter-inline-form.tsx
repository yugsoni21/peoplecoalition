"use client";

import { useEffect, useState } from "react";
import { useActionState } from "react";
import { submitNewsletter } from "@/actions/public-forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NEWSLETTER_SUBSCRIBED_COOKIE, isNewsletterCookiePresent } from "@/lib/newsletter-subscription";

const initial = { ok: false, message: "" };

export function NewsletterInlineForm({
  source = "footer",
  className,
  submitLabel = "Join",
  inputClassName,
  buttonClassName,
  subscribedText = "You are already subscribed to the newsletter.",
}: {
  source?: string;
  className?: string;
  submitLabel?: string;
  inputClassName?: string;
  buttonClassName?: string;
  subscribedText?: string;
} = {}) {
  const [state, formAction, pending] = useActionState(submitNewsletter, initial);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    setSubscribed(isNewsletterCookiePresent(document.cookie));
  }, []);

  useEffect(() => {
    if (state.ok) {
      setSubscribed(true);
      document.cookie = `${NEWSLETTER_SUBSCRIBED_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    }
  }, [state.ok]);

  if (subscribed) {
    return <p className="text-sm text-emerald-700 dark:text-emerald-400">{subscribedText}</p>;
  }

  return (
    <form action={formAction} className={className ?? "flex flex-col gap-2 sm:flex-row"}>
      <input type="text" name="company" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <Input
        type="email"
        name="email"
        required
        placeholder="you@email.com"
        className={inputClassName ?? "sm:max-w-[220px]"}
        aria-label="Email for newsletter"
      />
      <input type="hidden" name="source" value={source} />
      <Button type="submit" variant="accent" size="sm" className={buttonClassName} disabled={pending}>
        {pending ? "Joining…" : submitLabel}
      </Button>
      {state.message ? (
        <p className={`text-xs ${state.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600"}`} role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
