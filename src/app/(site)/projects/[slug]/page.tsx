import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Github } from "lucide-react";
import { getProject, getProjects, getProfile } from "@/lib/api";
import type { Profile, Project } from "@/types";
import { Reveal } from "@/components/site/reveal";
import { ProjectGallery } from "@/components/site/project-gallery";
import { ProjectCard } from "@/components/site/project-card";
import { ContactCta } from "@/components/site/contact-cta";

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = await getProject(slug);
    return {
      title: project.title,
      description: project.summary,
      openGraph: {
        title: project.title,
        description: project.summary,
        images: [{ url: project.thumbnail }],
        type: "article",
      },
    };
  } catch {
    return { title: "Project" };
  }
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;

  const [projectResult, projectsResult, profileResult] = await Promise.allSettled([
    getProject(slug),
    getProjects("?limit=100"),
    getProfile(),
  ]);

  if (projectResult.status !== "fulfilled") {
    notFound();
  }

  const project: Project = projectResult.value;
  const allProjects: Project[] =
    projectsResult.status === "fulfilled" ? projectsResult.value.data : [];
  const profile: Profile | null =
    profileResult.status === "fulfilled" ? profileResult.value : null;

  const related = allProjects
    .filter((item) => item.slug !== project.slug)
    .sort(
      (a, b) =>
        Number(b.categoryId === project.categoryId) - Number(a.categoryId === project.categoryId),
    )
    .slice(0, 2);

  const meta = [
    { label: "Client", value: project.client },
    { label: "Role", value: project.role },
    { label: "Year", value: project.year ? String(project.year) : null },
    { label: "Category", value: project.category?.name ?? null },
  ].filter((item) => item.value);

  return (
    <>
      <article>
        <header className="mx-auto w-full max-w-4xl px-6 pb-10 pt-14 sm:pt-20">
          <Reveal>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              All projects
            </Link>
          </Reveal>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <Reveal delay={0.04}>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] text-muted-foreground">
                  {project.category && <span>{project.category.name}</span>}
                  {project.category && project.year && <span className="text-border">/</span>}
                  {project.year && <span>{project.year}</span>}
                  {project.featured && (
                    <span className="rounded-full border border-border px-2 py-0.5">Featured</span>
                  )}
                </div>
                <h1 className="mt-3 text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-foreground sm:text-4xl">
                  {project.title}
                </h1>
              </Reveal>
              <Reveal delay={0.08}>
                <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                  {project.summary}
                </p>
              </Reveal>
            </div>

            <Reveal delay={0.12}>
              <div className="flex flex-col gap-2">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center justify-between gap-6 rounded-md bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Visit live site
                    <ArrowUpRight className="size-3.5" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center justify-between gap-6 rounded-md border border-border bg-card px-4 text-[0.8125rem] font-medium text-foreground transition-colors hover:border-foreground/25"
                  >
                    View source
                    <Github className="size-3.5" />
                  </a>
                )}
              </div>
            </Reveal>
          </div>

          {meta.length > 0 && (
            <Reveal delay={0.16}>
              <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y border-border py-5 sm:grid-cols-4">
                {meta.map((item) => (
                  <div key={item.label}>
                    <dt className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-sm text-foreground">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}
        </header>

        <section className="mx-auto w-full max-w-4xl px-6 pb-12">
          <Reveal>
            <ProjectGallery
              title={project.title}
              thumbnail={project.thumbnail}
              images={project.images}
            />
          </Reveal>
        </section>

        <section className="mx-auto w-full max-w-4xl px-6 pb-16">
          <div className="grid gap-10 lg:grid-cols-[200px_1fr] lg:gap-14">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="space-y-7">
                <div>
                  <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                    Built with
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border px-2 py-0.5 font-mono text-[0.625rem] text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {project.features.length > 0 && (
                  <div>
                    <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                      Highlights
                    </p>
                    <ul className="mt-3 space-y-2">
                      {project.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex gap-2 text-[0.8125rem] leading-relaxed text-muted-foreground"
                        >
                          <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>

            <div>
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                Overview
              </p>
              <div className="mt-3 space-y-4 text-pretty text-[0.9375rem] leading-relaxed text-muted-foreground">
                {project.description.split(/\n{2,}/).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {project.content && (
                <div
                  className="prose-fardin mt-8"
                  dangerouslySetInnerHTML={{ __html: project.content }}
                />
              )}

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
                <Link
                  href="/projects"
                  className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                  Back to all projects
                </Link>
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Discuss a similar project
                  <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </article>

      {related.length > 0 && (
        <section className="border-t border-border">
          <div className="mx-auto w-full max-w-4xl px-6 py-14">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">More projects</h2>
              <Link
                href="/projects"
                className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <ProjectCard key={item.id} project={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {profile && <ContactCta profile={profile} />}
    </>
  );
}
