import { NextResponse } from "next/server";
import { z } from "zod";
import { getSiteOrigin, getStripe, getStripeDonationCurrency } from "@/lib/stripe-server";
import { siteConfig } from "@/lib/utils";

const bodySchema = z.object({
  amountCents: z.number().int().min(100).max(1_000_000),
});

/**
 * Creates a Stripe Checkout Session for a one-time donation.
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ error: "Donations are not configured." }, { status: 503 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Amount must be between $1 and $10,000." }, { status: 400 });
  }

  const { amountCents } = parsed.data;
  const origin = getSiteOrigin();
  const currency = getStripeDonationCurrency();

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency,
            unit_amount: amountCents,
            product_data: {
              name: `Donation — ${siteConfig.name}`,
              description: "One-time contribution. Thank you for your support.",
            },
          },
        },
      ],
      success_url: `${origin}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/donate/canceled`,
      metadata: {
        type: "donation",
        amount_cents: String(amountCents),
        currency,
      },
    });

    if (!session.url) {
      return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
    }

    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("[stripe checkout]", e);
    return NextResponse.json({ error: "Payment provider error. Try again later." }, { status: 502 });
  }
}
