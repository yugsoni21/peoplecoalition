import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const siteConfig = {
  name: "People’s Coalition of Canada",
  shortName: "PCC",
  domain: "canadianpeople.org",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://canadianpeople.org",
  description:
    "A people-powered movement building a fairer, healthier, and more democratic Canada through advocacy, research, and community action.",
  locale: "en_CA",
};
