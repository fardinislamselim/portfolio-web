import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, GraduationCap } from "lucide-react";
import type { Certification, Education } from "@/types";
import { formatDateRange, formatMonthYear, mediaUrl } from "@/lib/utils";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

interface EducationSectionProps {
  educations: Education[];
  certifications: Certification[];
}

export function EducationSection({ educations, certifications }: EducationSectionProps) {
  const hasContent = educations.length > 0 || certifications.length > 0;

  return (
    <section id="education" className="border-t border-border">
      <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="Credentials"
            title="Education & Certifications"
            description="Academic background and verified technical certifications."
            action={
              <Link
                href="/experience"
                className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Full timeline
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            }
          />
        </Reveal>

        {!hasContent ? (
          <Reveal delay={0.05}>
            <div className="mt-8 rounded-xl border border-dashed border-border bg-card/40 px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                Education and certifications will appear here once added.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="mt-8 space-y-10">
            {educations.length > 0 && (
              <div>
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
                  Education
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {educations.map((education, index) => (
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
                            {formatDateRange(
                              education.startDate,
                              education.endDate,
                              education.current,
                            )}
                          </span>
                        </div>
                        <h3 className="mt-4 text-sm font-medium text-foreground">
                          {education.degree}
                        </h3>
                        <p className="mt-1 text-[0.8125rem] text-muted-foreground">
                          {education.field}
                        </p>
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
                  ))}
                </div>
              </div>
            )}

            {certifications.length > 0 && (
              <div>
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
                  Certifications
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {certifications.map((certification, index) => (
                    <Reveal key={certification.id} delay={index * 0.04}>
                      <article className="flex h-full flex-col rounded-lg border border-border bg-card p-4">
                        <div className="flex items-start justify-between gap-3">
                          <BadgeCheck className="size-4 shrink-0 text-muted-foreground" />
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
                            Verify credential
                            <ArrowUpRight className="size-3" />
                          </Link>
                        )}
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
