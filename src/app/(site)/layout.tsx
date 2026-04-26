import { auth } from "@/auth";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getPublicSiteSettings } from "@/lib/site-settings";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, session] = await Promise.all([getPublicSiteSettings(), auth()]);
  const showAdminLogin = session?.user?.role !== "ADMIN";

  return (
    <div className="relative">
      <div aria-hidden className="site-art-bg pointer-events-none fixed inset-0" />
      <div aria-hidden className="site-art-overlay pointer-events-none fixed inset-0" />
      <div className="relative z-10">
        <SiteHeader
          organizationName={settings.organizationName}
          donationUrl={settings.donationUrl}
          contactEmail={settings.contactEmail}
          social={settings.social}
          showAdminLogin={showAdminLogin}
        />
        <main className="min-h-0 flex-1 w-full min-w-0">{children}</main>
        <SiteFooter settings={settings} />
      </div>
    </div>
  );
}
