import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/types";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { ProjectCard } from "./project-card";

interface ProjectsProps {
  projects: Project[];
}

export function Projects({ projects }: ProjectsProps) {
  return (
    <section id="projects" className="border-t border-border">
      <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="Selected work"
            title="Projects"
            description="A few products I have designed and shipped end to end."
            action={
              <Link
                href="/projects"
                className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                All projects
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            }
          />
        </Reveal>

        {projects.length === 0 ? (
          <Reveal delay={0.05}>
            <div className="mt-8 rounded-xl border border-dashed border-border bg-card/40 px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                Featured projects will appear here once published.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {projects.slice(0, 4).map((project, index) => (
              <Reveal key={project.id} delay={index * 0.06}>
                <ProjectCard project={project} index={index} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
