import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/utils";
import { getPublicSiteSettings } from "@/lib/site-settings";

type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  from: string;
};

function readSmtpConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!host || !from) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || "").toLowerCase() === "true";
  return {
    host,
    port: Number.isFinite(port) ? port : 587,
    secure,
    user: process.env.SMTP_USER?.trim() || undefined,
    pass: process.env.SMTP_PASS?.trim() || undefined,
    from,
  };
}

function buildTransport(smtp: SmtpConfig) {
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function splitBatches<T>(list: T[], batchSize: number): T[][] {
  const batches: T[][] = [];
  for (let i = 0; i < list.length; i += batchSize) {
    batches.push(list.slice(i, i + batchSize));
  }
  return batches;
}

function formatReadableDate(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "long",
  }).format(date);
}

function buildAnnouncementEmail(args: {
  organizationName: string;
  subjectTitle: string;
  postUrl: string;
  summary: string;
  categoryText: string;
}): { subject: string; text: string; html: string } {
  const { organizationName, subjectTitle, postUrl, summary, categoryText } = args;
  const subject = `New from ${organizationName}: ${subjectTitle}`;
  const safeOrg = escapeHtml(organizationName);
  const safeTitle = escapeHtml(subjectTitle);
  const safeSummary = escapeHtml(summary);
  const safeCategories = escapeHtml(categoryText);
  const safeDate = escapeHtml(formatReadableDate());

  const text = [
    `${organizationName} just published a new story.`,
    "",
    subjectTitle,
    categoryText ? `Category: ${categoryText}` : "",
    summary ? `Summary: ${summary}` : "",
    "",
    `Read now: ${postUrl}`,
    "",
    `You are receiving this email because you subscribed to ${organizationName} updates.`,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="margin:0;padding:24px;background:#f6f6f2;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;border-collapse:collapse;background:#ffffff;border:1px solid #e5e2d8;">
              <tr>
                <td style="padding:24px 28px;background:#e2ffb1;border-bottom:1px solid #d6e8b8;">
                  <p style="margin:0;font:600 12px/1.4 Inter,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#252525;">
                    ${safeOrg}
                  </p>
                  <p style="margin:8px 0 0;font:500 13px/1.5 Inter,Arial,sans-serif;color:#3f3f3f;">
                    New post published · ${safeDate}
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding:28px;">
                  <h1 style="margin:0 0 12px;font:700 30px/1.2 Inter,Arial,sans-serif;letter-spacing:-0.02em;color:#0f0f0f;">
                    ${safeTitle}
                  </h1>
                  ${
                    safeCategories
                      ? `<p style="margin:0 0 12px;font:600 12px/1.5 Inter,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#5d5d5d;">${safeCategories}</p>`
                      : ""
                  }
                  ${
                    safeSummary
                      ? `<p style="margin:0 0 24px;font:400 16px/1.65 Inter,Arial,sans-serif;color:#2e2e2e;">${safeSummary}</p>`
                      : ""
                  }
                  <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                    <tr>
                      <td style="border-radius:6px;background:#111111;">
                        <a href="${postUrl}" style="display:inline-block;padding:12px 18px;font:600 14px/1.2 Inter,Arial,sans-serif;color:#ffffff;text-decoration:none;">
                          Read the full post
                        </a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 28px 24px;border-top:1px solid #ece8dd;">
                  <p style="margin:0;font:400 12px/1.6 Inter,Arial,sans-serif;color:#646464;">
                    You are receiving this email because you subscribed to updates from ${safeOrg}.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `;

  return { subject, text, html };
}

export async function notifySubscribersOfPublishedPost(postId: string): Promise<void> {
  const smtp = readSmtpConfig();
  if (!smtp) {
    console.warn("Newsletter email skipped: missing SMTP_HOST or EMAIL_FROM.");
    return;
  }

  const [post, subscribers] = await Promise.all([
    prisma.post.findFirst({
      where: { id: postId, deletedAt: null, status: "PUBLISHED" },
      select: {
        title: true,
        slug: true,
        subtitle: true,
        excerpt: true,
        categories: { select: { name: true } },
      },
    }),
    prisma.newsletterSubscriber.findMany({
      where: { subscribed: true },
      select: { email: true },
    }),
  ]);

  if (!post || subscribers.length === 0) return;

  const settings = await getPublicSiteSettings();
  const url = `${siteConfig.url}/blog/${post.slug}`;
  const summary = post.excerpt?.trim() || post.subtitle?.trim() || "";
  const categoryText = post.categories.map((c) => c.name).join(", ");
  const { subject, text, html } = buildAnnouncementEmail({
    organizationName: settings.organizationName,
    subjectTitle: post.title,
    postUrl: url,
    summary,
    categoryText,
  });

  const transporter = buildTransport(smtp);

  // Keep each message under common provider recipient limits.
  const batches = splitBatches(
    subscribers.map((s) => s.email),
    75,
  );
  for (const bcc of batches) {
    await transporter.sendMail({
      from: `"${settings.organizationName}" <${smtp.from}>`,
      to: smtp.from,
      bcc,
      subject,
      text,
      html,
    });
  }
}

export async function sendSubscriberTestEmail(recipient: string): Promise<void> {
  const smtp = readSmtpConfig();
  if (!smtp) {
    throw new Error("SMTP is not configured. Set SMTP_HOST and EMAIL_FROM first.");
  }

  const settings = await getPublicSiteSettings();
  const homeUrl = siteConfig.url;
  const safeRecipient = recipient.trim().toLowerCase();
  if (!safeRecipient) throw new Error("Recipient email is required.");

  const subject = `SMTP test from ${settings.organizationName}`;
  const { text, html } = buildAnnouncementEmail({
    organizationName: settings.organizationName,
    subjectTitle: "SMTP test successful",
    postUrl: homeUrl,
    summary: "If you received this message, your SMTP configuration is working correctly.",
    categoryText: "System test",
  });

  await buildTransport(smtp).sendMail({
    from: `"${settings.organizationName}" <${smtp.from}>`,
    to: safeRecipient,
    subject,
    text,
    html,
  });
}
