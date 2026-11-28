import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getProfile, getSkillCategories } from "@/lib/api";
import type { Profile, SkillCategory } from "@/types";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { TechIcon } from "@/components/site/tech-icon";
import { ContactCta } from "@/components/site/contact-cta";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "The technologies, tools and practices Md Fardin Islam Selim uses to build full-stack web products — React, Next.js, TypeScript, Node.js, PostgreSQL and more.",
};

export const dynamic = "force-dynamic";

const levelLabel: Record<string, string> = {
  BEGINNER: "Learning",
  INTERMEDIATE: "Working knowledge",
  ADVANCED: "Advanced",
  EXPERT: "Expert",
};

export default async function SkillsPage() {
  const [categoriesResult, profileResult] = await Promise.allSettled([
    getSkillCategories(),
    getProfile(),
  ]);

  const categories: SkillCategory[] =
    categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const profile: Profile | null =
    profileResult.status === "fulfilled" ? profileResult.value : null;

  const totalSkills = categories.reduce((sum, category) => sum + (category.skills?.length ?? 0), 0);

  return (
    <>
      <PageHero
        index="02"
        eyebrow="Capabilities"
        title="Tech stack"
        description="A working map of my stack. Not a checklist — each of these has shipped in production, been debugged at an awkward hour, and earned its place."
        aside={
          <div className="flex gap-6 border-t border-border pt-4 sm:border-t-0 sm:pt-0">
            <div>
              <p className="text-xl font-semibold tracking-tight text-foreground">{totalSkills}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Technologies</p>
            </div>
            <div>
              <p className="text-xl font-semibold tracking-tight text-foreground">{categories.length}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Disciplines</p>
            </div>
            <div>
              <p className="text-xl font-semibold tracking-tight text-foreground">
                {profile?.yearsExperience ?? 3}+
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">Years</p>
            </div>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-4xl px-6 pb-14">
        {categories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">Skills will appear here once added.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {categories.map((category, categoryIndex) => (
              <Reveal key={category.id} delay={categoryIndex * 0.04}>
                <div className="h-full rounded-xl border border-border bg-card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                        <TechIcon name={category.icon} className="size-4" />
                      </span>
                      <div>
                        <h2 className="text-sm font-medium text-foreground">{category.name}</h2>
                        <p className="font-mono text-[0.625rem] text-muted-foreground">
                          {(category.skills ?? []).length} technologies
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[0.625rem] text-muted-foreground">
                      {String(categoryIndex + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {category.description && (
                    <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted-foreground">
                      {category.description}
                    </p>
                  )}

                  <ul className="mt-4 space-y-3.5">
                    {(category.skills ?? []).map((skill) => (
                      <li key={skill.id}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="flex items-center gap-2 text-[0.8125rem] text-foreground">
                            <TechIcon name={skill.icon} className="size-3.5 text-muted-foreground" />
                            {skill.name}
                          </span>
                          <span className="font-mono text-[0.625rem] text-muted-foreground">
                            {levelLabel[skill.level] ?? skill.level}
                            {skill.years ? ` · ${skill.years}y` : ""}
                          </span>
                        </div>
                        <div className="mt-1.5 h-px w-full overflow-hidden bg-border">
                          <div
                            className="h-px bg-foreground/70"
                            style={{ width: `${Math.min(Math.max(skill.percentage, 4), 100)}%` }}
                          />
                        </div>
                        {skill.description && (
                          <p className="mt-1.5 text-[0.75rem] leading-relaxed text-muted-foreground">
                            {skill.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-border">
        <div className="mx-auto w-full max-w-4xl px-6 py-12">
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  Tools change. Clear thinking doesn&apos;t.
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  I pick the smallest tool that solves the problem, write down the trade-offs, and
                  leave the codebase easier to change than I found it.
                </p>
              </div>
              <Link
                href="/about"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-[0.8125rem] text-foreground transition-colors hover:border-foreground/25"
              >
                My approach
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {profile && <ContactCta profile={profile} />}
    </>
  );
}
