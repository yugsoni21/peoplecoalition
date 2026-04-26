"use client";

import { useRouter } from "next/navigation";
import { saveSiteSettings } from "@/actions/admin-actions";
import { sendTestSubscriberEmail } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { applyAdminActionResult, runAdminFormAction } from "@/lib/admin-action-feedback";

type Props = {
  organizationName: string;
  tagline: string;
  donationUrl: string;
  contactEmail: string;
  footerNote: string;
};

export function AdminSettingsForm({
  organizationName,
  tagline,
  donationUrl,
  contactEmail,
  footerNote,
}: Props) {
  const router = useRouter();
  return (
    <form
      action={async (formData) => {
        const result = await saveSiteSettings(formData);
        applyAdminActionResult(result, router);
      }}
      className="mt-8 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6"
    >
      <Input name="organizationName" placeholder="Organization name" defaultValue={organizationName} required />
      <Input name="tagline" placeholder="Tagline" defaultValue={tagline} />
      <Input name="donationUrl" placeholder="Donation URL" defaultValue={donationUrl} />
      <Input name="contactEmail" placeholder="Contact email" defaultValue={contactEmail} />
      <Textarea name="footerNote" placeholder="Footer note" defaultValue={footerNote} />
      <Button type="submit" variant="accent">
        Save settings
      </Button>

      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--muted)]/30 p-4">
        <p className="text-sm font-semibold">SMTP test email</p>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Send a one-off test message to confirm SMTP works before notifying subscribers.
        </p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input name="testEmail" placeholder="Recipient email (defaults to your admin email)" />
          <Button
            type="submit"
            formAction={async (formData) => {
              await runAdminFormAction(() => sendTestSubscriberEmail(formData), router);
            }}
            variant="outline"
            className="sm:shrink-0"
          >
            Send test email
          </Button>
        </div>
      </div>
    </form>
  );
}
