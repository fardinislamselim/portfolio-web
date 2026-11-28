import { getProfile, getSettings } from "@/lib/api";
import type { Profile, SiteSetting } from "@/types";
import { Navbar } from "@/components/site/navbar";
import { SiteFooter } from "@/components/site/site-footer";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  let profile: Profile | null = null;
  let settings: SiteSetting | null = null;

  try {
    [profile, settings] = await Promise.all([getProfile(), getSettings()]);
  } catch {
    // Render the shell even if the API is temporarily unavailable.
  }

  return (
    <div id="top" className="site flex min-h-screen flex-col bg-background">
      <Navbar profile={profile} />
      <main className="flex-1">{children}</main>
      <SiteFooter profile={profile} settings={settings} />
    </div>
  );
}
