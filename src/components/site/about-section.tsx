import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Profile } from "@/types";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

interface AboutSectionProps {
  profile: Profile;
}

export function AboutSection({ profile }: AboutSectionProps) {
  const bioParagraphs = (profile.bio || profile.shortBio || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (bioParagraphs.length === 0 && !profile.careerObjective && !profile.philosophy) {
    return null;
  }

  const facts = [
    profile.location ? { label: "Based in", value: profile.location } : null,
    profile.title ? { label: "Role", value: profile.title } : null,
    { label: "Availability", value: profile.availability ? "Open" : "Booked" },
  ].filter((item): item is { label: string; value: string } => item !== null);

  const stats = [
    { value: profile.projectsCompleted, label: "Projects" },
    { value: profile.clientsServed, label: "Clients" },
    { value: profile.articlesPublished, label: "Articles" },
  ].filter((stat) => stat.value > 0);

  return (
    <section id="about" className="border-t border-border">
      <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            index="01"
            eyebrow="About"
            title="About me"
            description={profile.title || undefined}
            action={
              <Link
                href="/about"
                className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                More about me
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            }
          />
        </Reveal>

        <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-12">
          <Reveal delay={0.04}>
            <div className="space-y-6">
              <dl className="space-y-3 text-sm">
                {facts.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 border-b border-border pb-3"
                  >
                    <dt className="text-muted-foreground">{item.label}</dt>
                    <dd className="text-right font-medium text-foreground">{item.value}</dd>
                  </div>
                ))}
              </dl>

              {stats.length > 0 && (
                <div className="grid grid-cols-3 gap-3 pt-1">
                  {stats.map((stat) => (
                    <div key={stat.label}>
                      <p className="text-lg font-semibold tracking-tight text-foreground">
                        {stat.value}+
                      </p>
                      <p className="text-[0.6875rem] text-muted-foreground">{stat.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          <div>
            {bioParagraphs.slice(0, 3).map((paragraph, index) => (
              <Reveal key={index} delay={0.04 + index * 0.04}>
                <p className="mb-4 text-pretty text-[0.9375rem] leading-relaxed text-muted-foreground last:mb-0">
                  {paragraph}
                </p>
              </Reveal>
            ))}

            {profile.careerObjective && (
              <Reveal delay={0.14}>
                <div className="mt-6 border-l-2 border-border pl-4">
                  <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
                    Focus
                  </p>
                  <p className="mt-1.5 text-pretty text-sm leading-relaxed text-foreground">
                    {profile.careerObjective}
                  </p>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
