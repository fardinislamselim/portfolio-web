import Link from "next/link";
import type { Profile, SiteSetting } from "@/types";
import { SocialLinks } from "./social-links";
import { LocalTime } from "./local-time";

interface SiteFooterProps {
  profile: Profile | null;
  settings: SiteSetting | null;
}

const links = [
  { label: "Projects", href: "/projects" },
  { label: "Stack", href: "/skills" },
  { label: "Experience", href: "/experience" },
  { label: "Writing", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export function SiteFooter({ profile, settings }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const email = profile?.email ?? settings?.contactEmail ?? "hello@fardin.dev";

  return (
    <footer className="border-t border-border">
      <div className="mx-auto w-full max-w-4xl px-6 py-12">
        <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight">
              <span className="flex size-6 items-center justify-center rounded-md border border-border bg-card text-[0.6875rem]">
                F
              </span>
              {profile?.fullName ?? "Md Fardin Islam Selim"}
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {settings?.footerText ??
                "Full-stack developer building fast, accessible web products with Next.js, Node.js and PostgreSQL."}
            </p>
            <a
              href={`mailto:${email}`}
              className="mt-4 inline-block text-sm text-foreground underline-offset-4 hover:underline"
            >
              {email}
            </a>
          </div>

          <div className="flex flex-col gap-8 sm:flex-row sm:gap-16">
            <nav aria-label="Footer">
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted-foreground">
                Pages
              </p>
              <ul className="mt-3 space-y-2">
                {links.map((link) => (
                  <li key={link.href} className={link.href === "/experience" ? "hidden" : undefined}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted-foreground">
                Elsewhere
              </p>
              <div className="mt-3">
                <SocialLinks links={profile?.socialLinks ?? []} />
              </div>
              <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                <p>{profile?.location ?? settings?.location ?? "Dhaka, Bangladesh"}</p>
                <LocalTime timezone={profile?.timezone} />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {profile?.fullName ?? "Md Fardin Islam Selim"}
          </p>
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em]">
            Built with Next.js · Express · PostgreSQL
          </p>
        </div>
      </div>
    </footer>
  );
}
