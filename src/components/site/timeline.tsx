import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Education, Experience } from "@/types";
import { formatDateRange } from "@/lib/utils";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

const employmentLabels: Record<string, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  FREELANCE: "Freelance",
  INTERNSHIP: "Internship",
};

interface TimelineProps {
  experiences: Experience[];
  educations: Education[];
}

export function Timeline({ experiences, educations }: TimelineProps) {
  if (experiences.length === 0 && educations.length === 0) return null;

  return (
    <section id="experience" className="hidden border-t border-border">
      <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="Background"
            title="Experience"
            description="Where I have worked, what I studied and the work in between."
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

        <ol className="mt-8 border-l border-border">
          {experiences.slice(0, 4).map((experience, index) => (
            <Reveal key={experience.id} as="li" delay={index * 0.04} className="relative pb-8 pl-6 last:pb-0">
              <span
                className="absolute -left-[3.5px] top-1.5 size-1.5 rounded-full bg-foreground ring-4 ring-background"
                aria-hidden
              />
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.6875rem] text-muted-foreground">
                <span>{formatDateRange(experience.startDate, experience.endDate, experience.current)}</span>
                <span className="text-border" aria-hidden>
                  /
                </span>
                <span>{employmentLabels[experience.employmentType] ?? experience.employmentType}</span>
              </div>
              <h3 className="mt-1.5 text-sm font-medium text-foreground">
                {experience.role}
                <span className="text-muted-foreground"> · {experience.company}</span>
              </h3>
              {experience.summary && (
                <p className="mt-1.5 max-w-2xl text-[0.8125rem] leading-relaxed text-muted-foreground">
                  {experience.summary}
                </p>
              )}
              {experience.technologies.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {experience.technologies.slice(0, 6).map((tech) => (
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

          {educations.slice(0, 2).map((education, index) => (
            <Reveal
              key={education.id}
              as="li"
              delay={(experiences.length + index) * 0.04}
              className="relative pb-8 pl-6 last:pb-0"
            >
              <span
                className="absolute -left-[3.5px] top-1.5 size-1.5 rounded-full border border-border bg-background ring-4 ring-background"
                aria-hidden
              />
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.6875rem] text-muted-foreground">
                <span>{formatDateRange(education.startDate, education.endDate, education.current)}</span>
                <span className="text-border" aria-hidden>
                  /
                </span>
                <span>Education</span>
              </div>
              <h3 className="mt-1.5 text-sm font-medium text-foreground">
                {education.degree}
                <span className="text-muted-foreground"> · {education.institution}</span>
              </h3>
              <p className="mt-1.5 text-[0.8125rem] text-muted-foreground">
                {education.field}
                {education.grade ? ` — ${education.grade}` : ""}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
