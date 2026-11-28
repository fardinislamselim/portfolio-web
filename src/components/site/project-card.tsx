import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Github } from "lucide-react";
import type { Project } from "@/types";
import { mediaUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  index?: number;
  className?: string;
}

export function ProjectCard({ project, className }: ProjectCardProps) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors duration-200 hover:border-foreground/25",
        className,
      )}
    >
      <Link
        href={`/projects/${project.slug}`}
        className="relative block overflow-hidden border-b border-border bg-muted"
        tabIndex={-1}
        aria-hidden
      >
        <div className="relative aspect-video overflow-hidden">
          <Image
            src={mediaUrl(project.thumbnail)}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 420px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            unoptimized={project.thumbnail.endsWith(".svg")}
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          <h3 className="text-[0.9375rem] font-medium tracking-tight text-foreground">
            <Link href={`/projects/${project.slug}`} className="hover:underline">
              {project.title}
            </Link>
          </h3>
          {project.year && (
            <span className="ml-auto font-mono text-[0.6875rem] text-muted-foreground">
              {project.year}
            </span>
          )}
        </div>

        <p className="mt-2 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
          {project.summary}
        </p>

        {project.technologies.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-border px-2 py-0.5 font-mono text-[0.625rem] leading-relaxed text-muted-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center gap-4 pt-5 text-xs">
          {project.liveUrl && (
            <Link
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-foreground transition-colors hover:text-muted-foreground"
            >
              Live demo
              <ArrowUpRight className="size-3.5" />
            </Link>
          )}
          {project.repoUrl && (
            <Link
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Github className="size-3.5" />
              Code
            </Link>
          )}
          {!project.liveUrl && !project.repoUrl && (
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1 text-foreground transition-colors hover:text-muted-foreground"
            >
              Case study
              <ArrowUpRight className="size-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
