import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, GraduationCap, MapPin } from "lucide-react";
import { getCertifications, getEducations, getExperiences, getProfile } from "@/lib/api";
import type { Certification, Education, Experience, Profile } from "@/types";
import { formatDateRange, formatMonthYear, mediaUrl } from "@/lib/utils";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { ContactCta } from "@/components/site/contact-cta";

export const metadata: Metadata = {
  title: "Experience & Education",
  description:
    "The professional timeline of Md Fardin Islam Selim — roles, responsibilities, education and certifications.",
};

export const dynamic = "force-dynamic";

const employmentLabels: Record<string, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  FREELANCE: "Freelance",
  INTERNSHIP: "Internship",
};

export default async function ExperiencePage() {
  const [experiencesResult, educationsResult, certificationsResult, profileResult] =
    await Promise.allSettled([
      getExperiences(),
      getEducations(),
      getCertifications(),
      getProfile(),
    ]);

  const experiences: Experience[] =
    experiencesResult.status === "fulfilled" ? experiencesResult.value : [];
  const educations: Education[] =
    educationsResult.status === "fulfilled" ? educationsResult.value : [];
  const certifications: Certification[] =
    certificationsResult.status === "fulfilled" ? certificationsResult.value : [];
  const profile: Profile | null =
    profileResult.status === "fulfilled" ? profileResult.value : null;

  const currentRole = experiences.find((experience) => experience.current);

  return (
    <>
      <PageHero
        index="03"
        eyebrow="Track record"
        title="Experience & education"
        description="Roles, responsibilities and the outcomes that came with them — plus the education and credentials behind the work."
        aside={
          currentRole ? (
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                Currently
              </p>
              <p className="mt-1.5 text-sm font-medium text-foreground">{currentRole.role}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                {currentRole.company}
                {currentRole.location ? ` · ${currentRole.location}` : ""}
              </p>
            </div>
          ) : undefined
        }
      />

      <section className="hidden mx-auto w-full max-w-4xl px-6 pb-14">
        <div className="grid gap-10 lg:grid-cols-[180px_1fr] lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
              Experience
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {experiences.length} roles across product teams, agencies and independent client work.
            </p>
          </div>

          <div>
            {experiences.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border px-6 py-14 text-center text-sm text-muted-foreground">
                Experience entries will appear here.
              </div>
            ) : (
              <ol className="border-l border-border">
                {experiences.map((experience, index) => (
                  <Reveal
                    key={experience.id}
                    as="li"
                    delay={index * 0.04}
                    className="relative pb-9 pl-6 last:pb-0"
                  >
                    <span
                      className="absolute -left-[3.5px] top-1.5 size-1.5 rounded-full bg-foreground ring-4 ring-background"
                      aria-hidden
                    />

                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="text-sm font-medium text-foreground">{experience.role}</h3>
                      <span className="font-mono text-[0.625rem] text-muted-foreground">
                        {formatDateRange(experience.startDate, experience.endDate, experience.current)}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {experience.companyUrl ? (
                        <Link
                          href={experience.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-foreground transition-colors hover:text-muted-foreground"
                        >
                          {experience.company}
                          <ArrowUpRight className="size-3" />
                        </Link>
                      ) : (
                        <span className="text-foreground">{experience.company}</span>
                      )}
                      {experience.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3" /> {experience.location}
                        </span>
                      )}
                      <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[0.625rem]">
                        {employmentLabels[experience.employmentType] ?? experience.employmentType}
                      </span>
                    </div>

                    {experience.summary && (
                      <p className="mt-2.5 text-pretty text-[0.8125rem] leading-relaxed text-muted-foreground">
                        {experience.summary}
                      </p>
                    )}

                    {experience.achievements.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {experience.achievements.map((achievement) => (
                          <li
                            key={achievement}
                            className="flex gap-2 text-[0.8125rem] leading-relaxed text-muted-foreground"
                          >
                            <span className="mt-[0.5rem] size-1 shrink-0 rounded-full bg-foreground/40" />
                            {achievement}
                          </li>
                        ))}
                      </ul>
                    )}

                    {experience.technologies.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {experience.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-border px-2 py-0.5 font-mono text-[0.625rem] text-muted-foreground"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </Reveal>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto w-full max-w-4xl px-6 py-12">
          <h2 className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
            Education
          </h2>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {educations.length === 0 ? (
              <p className="text-sm text-muted-foreground">Education entries will appear here.</p>
            ) : (
              educations.map((education, index) => (
                <Reveal key={education.id} delay={index * 0.04}>
                  <article className="flex h-full flex-col rounded-lg border border-border bg-card p-5">
                    <div className="flex items-start justify-between gap-4">
                      {education.logo ? (
                        <div className="flex size-9 items-center justify-center overflow-hidden rounded-md border border-border bg-background">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={mediaUrl(education.logo)}
                            alt={education.institution}
                            className="size-full object-contain p-1"
                          />
                        </div>
                      ) : (
                        <span className="flex size-9 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                          <GraduationCap className="size-4" />
                        </span>
                      )}
                      <span className="font-mono text-[0.625rem] text-muted-foreground">
                        {formatDateRange(education.startDate, education.endDate, education.current)}
                      </span>
                    </div>
                    <h3 className="mt-4 text-sm font-medium text-foreground">{education.degree}</h3>
                    <p className="mt-1 text-[0.8125rem] text-muted-foreground">{education.field}</p>
                    <p className="mt-2 text-[0.8125rem] text-muted-foreground">
                      {education.institution}
                      {education.location ? ` · ${education.location}` : ""}
                    </p>
                    {education.grade && (
                      <p className="mt-1 font-mono text-[0.625rem] text-muted-foreground">
                        {education.grade}
                      </p>
                    )}
                    {education.description && (
                      <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted-foreground">
                        {education.description}
                      </p>
                    )}
                  </article>
                </Reveal>
              ))
            )}
          </div>
        </div>
      </section>

      {certifications.length > 0 && (
        <section id="certifications" className="border-t border-border">
          <div className="mx-auto w-full max-w-4xl px-6 py-12">
            <h2 className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
              Certifications
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {certifications.map((certification, index) => (
                <Reveal key={certification.id} delay={index * 0.04}>
                  <div className="flex h-full flex-col rounded-lg border border-border bg-card p-4">
                    <div className="flex items-start justify-between">
                      <BadgeCheck className="size-4 text-muted-foreground" />
                      <span className="font-mono text-[0.625rem] text-muted-foreground">
                        {formatMonthYear(certification.issueDate)}
                      </span>
                    </div>
                    <h3 className="mt-3 text-[0.8125rem] font-medium leading-snug text-foreground">
                      {certification.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">{certification.issuer}</p>
                    {certification.credentialUrl && (
                      <Link
                        href={certification.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-flex w-fit items-center gap-1 pt-3 text-[0.6875rem] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        Verify credential <ArrowUpRight className="size-3" />
                      </Link>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-border">
        <div className="mx-auto w-full max-w-4xl px-6 py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-foreground">Looking for the one-page version?</p>
              <p className="mt-1 text-[0.8125rem] text-muted-foreground">
                Download the resume for a condensed summary of roles and skills.
              </p>
            </div>
            <Link
              href={mediaUrl(profile?.resumeUrl ?? "/documents/md-fardin-islam-selim-resume.pdf")}
              download
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Download resume
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {profile && <ContactCta profile={profile} />}
    </>
  );
}
