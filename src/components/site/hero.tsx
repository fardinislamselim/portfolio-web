import Link from "next/link";
import { ArrowRight, ArrowUpRight, Github, Linkedin, Mail, MapPin } from "lucide-react";
import type { Profile, SiteSetting } from "@/types";
import { mediaUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";

interface HeroProps {
  profile: Profile;
  settings: SiteSetting | null;
}

export function Hero({ profile, settings }: HeroProps) {
  const resumeUrl = profile.resumeUrl ?? settings?.resumeUrl;
  const github = profile.socialLinks.find((link) => /github/i.test(link.platform))?.url;
  const linkedin = profile.socialLinks.find((link) => /linkedin/i.test(link.platform))?.url;
  const availabilityLabel = profile.availability
    ? profile.availabilityNote || "Open to Full-Stack Developer Roles"
    : "Currently booked";

  return (
    <section className="mx-auto w-full max-w-4xl px-6 pb-16 pt-16 sm:pb-20 sm:pt-24">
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
        <h1 className="mt-6 max-w-3xl text-balance text-4xl font-semibold leading-[1.1] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-[3.5rem]">
          Full-stack developer building production-ready web products.
        </h1>
      </Reveal>

      <Reveal delay={0.08}>
        <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-[1.0625rem]">
          {profile.shortBio}
        </p>
        <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
          Specialised in Next.js, TypeScript, Node.js, PostgreSQL and Prisma — from data model to the
          last accessible detail.
        </p>
      </Reveal>

      <Reveal delay={0.12}>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button asChild size="lg">
            <Link href="/projects">
              View projects
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/contact">
              Get in touch
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
          {resumeUrl && (
            <a
              href={mediaUrl(resumeUrl)}
              download
              className="inline-flex h-11 items-center gap-2 px-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Download resume
            </a>
          )}
        </div>
      </Reveal>

      <Reveal delay={0.16}>
        <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-border pt-5">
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
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Mail className="size-4" />
            </a>
          </div>
          <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5" />
            {profile.location}
          </span>
          <span className="hidden text-xs text-muted-foreground">
            {profile.yearsExperience}+ years experience
          </span>
        </div>
      </Reveal>
    </section>
  );
}
