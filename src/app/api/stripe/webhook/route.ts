import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe-server";

/**
 * Configure in Stripe Dashboard → Developers → Webhooks:
 * URL: {NEXT_PUBLIC_SITE_URL}/api/stripe/webhook
 * Events: checkout.session.completed (optional: payment_intent.succeeded)
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("[stripe webhook] signature", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.metadata?.type === "donation") {
      // Hook for future: persist to DB, send receipt email, etc.
      console.info("[stripe donation completed]", session.id, session.amount_total, session.currency);
    }
  }

  return NextResponse.json({ received: true });
}
