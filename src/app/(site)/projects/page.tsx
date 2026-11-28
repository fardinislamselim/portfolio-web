import type { Metadata } from "next";
import { getCategories, getProfile, getProjects } from "@/lib/api";
import type { Category, Profile, Project } from "@/types";
import { PageHero } from "@/components/site/page-hero";
import { ProjectsExplorer } from "@/components/site/projects-explorer";
import { ContactCta } from "@/components/site/contact-cta";
import { Reveal } from "@/components/site/reveal";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Case studies and products built by Md Fardin Islam Selim — from analytics dashboards to headless commerce, each with the engineering decisions behind it.",
};

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const [projectsResult, categoriesResult, profileResult] = await Promise.allSettled([
    getProjects("?limit=100"),
    getCategories(),
    getProfile(),
  ]);

  const projects: Project[] =
    projectsResult.status === "fulfilled" ? projectsResult.value.data : [];
  const categories: Category[] =
    categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const profile: Profile | null =
    profileResult.status === "fulfilled" ? profileResult.value : null;

  const usedCategories = categories.filter((category) =>
    projects.some((project) => project.category?.slug === category.slug),
  );

  return (
    <>
      <PageHero
        index="01"
        eyebrow="Selected work"
        title="Projects"
        description="Every project here shipped. Each case study covers the problem, the constraints and the decisions that shaped the result."
        aside={
          <div className="flex gap-6 border-t border-border pt-4 sm:border-t-0 sm:pt-0">
            <div>
              <p className="text-xl font-semibold tracking-tight text-foreground">{projects.length}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Case studies</p>
            </div>
            <div>
              <p className="text-xl font-semibold tracking-tight text-foreground">
                {projects.filter((project) => project.featured).length}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">Featured</p>
            </div>
            <div>
              <p className="text-xl font-semibold tracking-tight text-foreground">
                {usedCategories.length}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">Disciplines</p>
            </div>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-4xl px-6 pb-16">
        {projects.length === 0 ? (
          <Reveal>
            <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
              <p className="text-sm text-foreground">No published projects yet.</p>
              <p className="mt-1.5 text-[0.8125rem] text-muted-foreground">
                Projects added in the admin dashboard will appear here.
              </p>
            </div>
          </Reveal>
        ) : (
          <Reveal>
            <ProjectsExplorer
              projects={projects}
              categories={usedCategories.map((category) => ({
                id: category.id,
                name: category.name,
                slug: category.slug,
              }))}
            />
          </Reveal>
        )}
      </section>

      {profile && <ContactCta profile={profile} />}
    </>
  );
}
