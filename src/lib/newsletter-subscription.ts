export const NEWSLETTER_SUBSCRIBED_COOKIE = "newsletter_subscribed";
export const NEWSLETTER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export function isNewsletterCookiePresent(cookieHeader: string | null | undefined): boolean {
  if (!cookieHeader) return false;
  return cookieHeader
    .split(";")
    .map((part) => part.trim())
    .some((part) => part === `${NEWSLETTER_SUBSCRIBED_COOKIE}=1`);
}
