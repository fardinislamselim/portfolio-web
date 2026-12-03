import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Github, Linkedin, Mail, MapPin } from "lucide-react";
import type { Profile, SiteSetting } from "@/types";
import { mediaUrl, resumeDownloadUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";

interface HeroProps {
  profile: Profile;
  settings: SiteSetting | null;
}

export function Hero({ profile, settings }: HeroProps) {
  const resumeUrl = profile.resumeUrl ?? settings?.resumeUrl;
  const heroImage = mediaUrl(profile.heroImageUrl || "/Fardin-Islam.png");
  const github = profile.socialLinks.find((link) => /github/i.test(link.platform))?.url;
  const linkedin = profile.socialLinks.find((link) => /linkedin/i.test(link.platform))?.url;
  const availabilityLabel = profile.availability
    ? profile.availabilityNote || "Available for select projects"
    : "Currently booked";
  const headline = profile.tagline || profile.title || profile.fullName;

  return (
    <section className="mx-auto w-full max-w-4xl px-6 pb-14 pt-12 sm:pb-16 sm:pt-16">
      <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
        <div className="pb-2 lg:pb-6">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1">
              <span className="relative flex size-1.5">
                <span
                  className={
                    profile.availability
                      ? "absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-50"
                      : "absolute inline-flex size-full rounded-full bg-amber-500 opacity-50"
                  }
                />
                <span
                  className={
                    profile.availability
                      ? "relative inline-flex size-1.5 rounded-full bg-emerald-500"
                      : "relative inline-flex size-1.5 rounded-full bg-amber-500"
                  }
                />
              </span>
              <span className="text-xs text-muted-foreground">{availabilityLabel}</span>
            </div>
          </Reveal>

          <Reveal delay={0.04}>
            {(profile.fullName || profile.title) && (
              <p className="mt-5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground">
                {[profile.fullName, profile.title].filter(Boolean).join(" · ")}
              </p>
            )}
            <h1 className="mt-2.5 text-balance text-2xl font-semibold leading-[1.15] tracking-[-0.03em] text-foreground sm:text-3xl lg:text-[2.25rem]">
              {headline}
            </h1>
          </Reveal>

          {profile.shortBio && (
            <Reveal delay={0.08}>
              <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                {profile.shortBio}
              </p>
            </Reveal>
          )}

          <Reveal delay={0.12}>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild size="default">
                <Link href="/projects">
                  View projects
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="default" variant="outline">
                <Link href="/contact">
                  Get in touch
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
              {resumeUrl && (
                <a
                  href={resumeDownloadUrl(resumeUrl)}
                  download
                  className="inline-flex h-10 items-center gap-2 px-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Download resume
                </a>
              )}
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="flex justify-center lg:justify-end">
          <div className="relative aspect-[4/5] w-full max-w-[270px] sm:max-w-[300px] lg:max-w-[320px]">
            <Image
              src={heroImage}
              alt={profile.fullName}
              fill
              priority
              sizes="(max-width: 640px) 270px, (max-width: 1024px) 300px, 320px"
              className="object-contain object-bottom"
              unoptimized={heroImage.endsWith(".svg")}
            />
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.16}>
        <div className="flex flex-wrap items-center gap-4 border-t border-border pt-5">
          <div className="flex items-center gap-1.5">
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Github className="size-4" />
              </a>
            )}
            {linkedin && (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Linkedin className="size-4" />
              </a>
            )}
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                aria-label="Email"
                className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Mail className="size-4" />
              </a>
            )}
          </div>
          {profile.location && (
            <>
              <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5" />
                {profile.location}
              </span>
            </>
          )}
        </div>
      </Reveal>
    </section>
  );
}
