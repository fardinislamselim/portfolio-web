import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, MapPin } from "lucide-react";
import { getCertifications, getProfile, getTestimonials } from "@/lib/api";
import { formatDate, mediaUrl } from "@/lib/utils";
import type { Certification, Profile, Testimonial } from "@/types";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { ContactCta } from "@/components/site/contact-cta";
import { DataUnavailable } from "@/components/site/data-unavailable";

export const metadata: Metadata = {
  title: "About",
  description:
    "The background, career objectives and working philosophy of Md Fardin Islam Selim, a full stack web developer in Dhaka.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [profileResult, certificationsResult, testimonialsResult] = await Promise.allSettled([
    getProfile(),
    getCertifications(),
    getTestimonials(true),
  ]);

  const profile: Profile | null = profileResult.status === "fulfilled" ? profileResult.value : null;
  const certifications: Certification[] =
    certificationsResult.status === "fulfilled" ? certificationsResult.value : [];
  const testimonials: Testimonial[] =
    testimonialsResult.status === "fulfilled" ? testimonialsResult.value : [];

  if (!profile) {
    return (
      <div className="pt-20">
        <DataUnavailable label="profile" />
      </div>
    );
  }

  const bioParagraphs = profile.bio.split(/\n{2,}/).filter(Boolean);
  const journey = (profile.journey ?? "").split(/\n{2,}/).filter(Boolean);
  const stats = [
    { value: `${profile.yearsExperience}+`, label: "Years experience" },
    { value: profile.projectsCompleted, label: "Projects delivered" },
    { value: profile.clientsServed, label: "Clients & teams" },
    { value: profile.articlesPublished, label: "Articles published" },
  ];

  return (
    <>
      <PageHero
        index="01"
        eyebrow="About"
        title={profile.tagline}
        description={profile.shortBio}
        aside={
          <div className="w-full max-w-[220px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-border bg-muted">
              <Image
                src={mediaUrl(profile.avatarUrl)}
                alt={profile.fullName}
                fill
                sizes="220px"
                className="object-cover"
                unoptimized={profile.avatarUrl?.endsWith(".svg")}
              />
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3" />
              {profile.location}
            </p>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-4xl px-6 pb-14">
        <div className="grid gap-10 border-t border-border pt-10 lg:grid-cols-[220px_1fr] lg:gap-14">
          <div>
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
              The short version
            </p>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                { label: "Based in", value: profile.location },
                { label: "Focus", value: "Product engineering" },
                { label: "Experience", value: `${profile.yearsExperience}+ years` },
                {
                  label: "Availability",
                  value: profile.availability ? "Open" : "Booked",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={
                    item.label === "Experience"
                      ? "hidden"
                      : "flex items-center justify-between gap-4 border-b border-border pb-3"
                  }
                >
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="text-foreground">{item.value}</dd>
                </div>
              ))}
            </dl>
            <a
              href={`mailto:${profile.email}`}
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-foreground underline-offset-4 hover:underline"
            >
              {profile.email}
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>

          <div>
            {bioParagraphs.map((paragraph, index) => (
              <Reveal key={index} delay={index * 0.04}>
                <p className="mb-4 text-pretty text-[0.9375rem] leading-relaxed text-muted-foreground last:mb-0">
                  {paragraph}
                </p>
              </Reveal>
            ))}

            {profile.careerObjective && (
              <Reveal delay={0.1}>
                <div className="mt-7 border-l-2 border-border pl-4">
                  <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
                    What I&apos;m looking for
                  </p>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-foreground">
                    {profile.careerObjective}
                  </p>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {journey.length > 0 && (
        <section className="border-t border-border">
          <div className="mx-auto w-full max-w-4xl px-6 py-14">
            <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
              <div>
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
                  The journey
                </p>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                  How I got here
                </h2>
              </div>
              <div className="relative border-l border-border">
                <div className="space-y-8">
                  {journey.map((paragraph, index) => (
                    <Reveal key={index} delay={index * 0.05}>
                      <div className="relative pl-6">
                        <span className="absolute -left-[3.5px] top-1.5 size-1.5 rounded-full bg-foreground ring-4 ring-background" />
                        <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                          Chapter {String(index + 1).padStart(2, "0")}
                        </p>
                        <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">
                          {paragraph}
                        </p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {profile.philosophy && (
        <section className="border-t border-border">
          <div className="mx-auto w-full max-w-4xl px-6 py-14">
            <Reveal>
              <blockquote className="mx-auto max-w-2xl text-center">
                <p className="text-balance text-xl font-medium leading-relaxed tracking-tight text-foreground sm:text-2xl">
                  &ldquo;{profile.philosophy.split(/\n{2,}/)[0]}&rdquo;
                </p>
                <footer className="mt-4 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
                  Working philosophy
                </footer>
              </blockquote>
            </Reveal>
          </div>
        </section>
      )}

      <section className="border-t border-border">
        <div className="mx-auto w-full max-w-4xl px-6 py-14">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {stats.map((stat, index) => (
              <Reveal
                key={stat.label}
                delay={index * 0.04}
                className={stat.label === "Years experience" ? "hidden" : undefined}
              >
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {certifications.length > 0 && (
            <div className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
                    Credentials
                  </p>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                    Certifications
                  </h2>
                </div>
                <Link
                  href="/experience#certifications"
                  className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {certifications.slice(0, 4).map((certification, index) => (
                  <Reveal key={certification.id} delay={index * 0.04}>
                    <div className="flex h-full flex-col rounded-lg border border-border bg-card p-4">
                      <BadgeCheck className="size-4 text-muted-foreground" />
                      <h3 className="mt-3 text-sm font-medium leading-snug text-foreground">
                        {certification.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-muted-foreground">{certification.issuer}</p>
                      <p className="mt-auto pt-3 font-mono text-[0.625rem] text-muted-foreground">
                        {formatDate(certification.issueDate, { month: "short", year: "numeric" })}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {testimonials.length > 0 && (
        <section id="testimonials" className="border-t border-border">
          <div className="mx-auto w-full max-w-4xl px-6 py-14">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
              Testimonials
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
              What people say
            </h2>
            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {testimonials.map((testimonial, index) => (
                <Reveal key={testimonial.id} delay={index * 0.05}>
                  <figure className="flex h-full flex-col rounded-lg border border-border bg-card p-5">
                    <div className="flex gap-0.5 text-foreground" aria-label={`${testimonial.rating} out of 5`}>
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <span
                          key={starIndex}
                          className={starIndex < testimonial.rating ? "opacity-100" : "opacity-20"}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <blockquote className="mt-4 flex-1 text-pretty text-[0.8125rem] leading-relaxed text-muted-foreground">
                      &ldquo;{testimonial.content}&rdquo;
                    </blockquote>
                    <figcaption className="mt-5 border-t border-border pt-4">
                      <p className="text-[0.8125rem] font-medium text-foreground">{testimonial.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {testimonial.designation}
                        {testimonial.company ? ` · ${testimonial.company}` : ""}
                      </p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <ContactCta profile={profile} />
    </>
  );
}
