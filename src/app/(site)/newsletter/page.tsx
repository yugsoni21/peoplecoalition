import { cookies } from "next/headers";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { isNewsletterCookiePresent } from "@/lib/newsletter-subscription";

export default async function NewsletterPage() {
  const cookieHeader = (await cookies()).toString();
  const alreadySubscribed = isNewsletterCookiePresent(cookieHeader);
  return (
    <>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-semibold tracking-tight">Stay updated</h1>
        {alreadySubscribed ? (
          <p className="mt-3 text-emerald-700 dark:text-emerald-400">
            You have already signed up for the newsletter.
          </p>
        ) : (
          <p className="mt-3 text-[var(--muted-foreground)]">Sign up for practical updates on campaigns and research.</p>
        )}
      </div>
      {!alreadySubscribed ? <NewsletterSection /> : null}
    </>
  );
}
