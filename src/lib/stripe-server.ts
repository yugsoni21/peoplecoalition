import Stripe from "stripe";
import { siteConfig } from "@/lib/utils";

let stripeSingleton: Stripe | null | undefined;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  if (stripeSingleton === undefined) {
    stripeSingleton = new Stripe(key);
  }
  return stripeSingleton;
}

export function isStripeDonationsConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function getStripeDonationCurrency(): string {
  return (process.env.STRIPE_DONATION_CURRENCY ?? "cad").trim().toLowerCase() || "cad";
}

/** Canonical site URL for Stripe redirects (no trailing slash). */
export function getSiteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || siteConfig.url;
  return raw.replace(/\/$/, "");
}
