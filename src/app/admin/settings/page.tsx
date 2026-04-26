import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guard";
import { AdminSettingsForm } from "@/components/admin/admin-settings-form";

function parse<T>(value: string | undefined, fallback: T): T {
  if (!value) return fallback;
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

export default async function AdminSettingsPage() {
  await requireAdmin();
  const rows = await prisma.siteSetting.findMany({ where: { key: { in: ["public_brand", "public_contact"] } } });
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const brand = parse<{ organizationName?: string; tagline?: string; donationUrl?: string }>(map.public_brand, {});
  const contact = parse<{ contactEmail?: string; footerNote?: string }>(map.public_contact, {});

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Site settings</h1>
      <p className="mt-2 text-[var(--muted-foreground)]">Manage branding, CTAs, and contact details.</p>
      <AdminSettingsForm
        organizationName={brand.organizationName ?? "People’s Coalition of Canada"}
        tagline={brand.tagline ?? ""}
        donationUrl={brand.donationUrl ?? "/donate"}
        contactEmail={contact.contactEmail ?? "hello@canadianpeople.org"}
        footerNote={contact.footerNote ?? ""}
      />
    </div>
  );
}
