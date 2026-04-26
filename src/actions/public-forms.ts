"use server";

import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { contactSchema, newsletterSchema } from "@/schemas/forms";
import { NEWSLETTER_COOKIE_MAX_AGE, NEWSLETTER_SUBSCRIBED_COOKIE } from "@/lib/newsletter-subscription";

export type FormState = {
  ok: boolean;
  message: string;
};

export async function submitContact(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject") || undefined,
    message: formData.get("message"),
    website: formData.get("website") || "",
  };
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.errors[0]?.message ?? "Invalid input",
    };
  }
  if (parsed.data.website) {
    return { ok: true, message: "Thanks — we’ll be in touch." };
  }
  await prisma.contactSubmission.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    },
  });
  return { ok: true, message: "Thanks — we’ve received your message." };
}

export async function submitNewsletter(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = {
    email: formData.get("email"),
    source: formData.get("source") || undefined,
    company: formData.get("company") || "",
  };
  const parsed = newsletterSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.errors[0]?.message ?? "Invalid input",
    };
  }
  if (parsed.data.company) {
    const store = await cookies();
    store.set(NEWSLETTER_SUBSCRIBED_COOKIE, "1", {
      path: "/",
      maxAge: NEWSLETTER_COOKIE_MAX_AGE,
      sameSite: "lax",
      httpOnly: false,
    });
    return { ok: true, message: "You’re on the list." };
  }
  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.newsletterSubscriber.findUnique({
    where: { email },
    select: { id: true, subscribed: true },
  });
  await prisma.newsletterSubscriber.upsert({
    where: { email },
    create: {
      email,
      source: parsed.data.source,
      subscribed: true,
    },
    update: { subscribed: true, source: parsed.data.source },
  });
  const store = await cookies();
  store.set(NEWSLETTER_SUBSCRIBED_COOKIE, "1", {
    path: "/",
    maxAge: NEWSLETTER_COOKIE_MAX_AGE,
    sameSite: "lax",
    httpOnly: false,
  });
  if (existing?.subscribed) {
    return { ok: true, message: "You’re already subscribed to the newsletter." };
  }
  return { ok: true, message: "You’re on the list. Watch your inbox." };
}
