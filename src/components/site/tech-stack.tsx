import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SkillCategory } from "@/types";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

interface TechStackProps {
  categories: SkillCategory[];
}

export function TechStack({ categories }: TechStackProps) {
  const visible = categories.filter((category) => (category.skills ?? []).length > 0);
  if (visible.length === 0) return null;

  return (
    <section id="stack" className="border-t border-border">
      <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="Toolkit"
            title="Tech stack"
            description="The tools I use to take a product from data model to deployment."
            action={
              <Link
                href="/skills"
                className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Full skill set
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            }
          />
        </Reveal>

        <div className="mt-8 space-y-7">
          {visible.map((category, index) => (
            <Reveal key={category.id} delay={index * 0.05}>
              <div className="grid gap-3 sm:grid-cols-[180px_1fr] sm:gap-6">
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground sm:pt-1.5">
                  {category.name}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(category.skills ?? []).map((skill) => (
                    <span
                      key={skill.id}
                      className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-foreground transition-colors hover:border-foreground/25"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
