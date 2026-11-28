"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Project } from "@/types";
import { ProjectCard } from "./project-card";
import { cn } from "@/lib/utils";

interface ProjectsExplorerProps {
  projects: Project[];
  categories: { id: string; name: string; slug: string }[];
}

export function ProjectsExplorer({ projects, categories }: ProjectsExplorerProps) {
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory = active === "all" || project.category?.slug === active;
      if (!matchesCategory) return false;
      if (!term) return true;
      return (
        project.title.toLowerCase().includes(term) ||
        project.summary.toLowerCase().includes(term) ||
        project.technologies.some((tech) => tech.toLowerCase().includes(term))
      );
    });
  }, [projects, active, query]);

  return (
    <div>
      <div className="flex flex-col gap-3 border-y border-border py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
          <FilterChip
            label="All"
            count={projects.length}
            active={active === "all"}
            onClick={() => setActive("all")}
          />
          {categories.map((category) => {
            const count = projects.filter((project) => project.category?.slug === category.slug).length;
            if (count === 0) return null;
            return (
              <FilterChip
                key={category.id}
                label={category.name}
                count={count}
                active={active === category.slug}
                onClick={() => setActive(category.slug)}
              />
            );
          })}
        </div>

        <div className="relative w-full sm:w-60">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="h-8 w-full rounded-md border border-input bg-background pl-8 pr-3 text-[0.8125rem] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-foreground/40"
          />
        </div>
      </div>

      <p className="mt-4 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
        {filtered.length} of {projects.length} projects
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
          <p className="text-sm text-foreground">No projects match that search.</p>
          <p className="mt-1.5 text-[0.8125rem] text-muted-foreground">
            Try another technology or clear the filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setActive("all");
              setQuery("");
            }}
            className="mt-5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground transition-colors hover:border-foreground/25"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[0.8125rem] transition-colors",
        active
          ? "bg-muted font-medium text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}
    >
      {label}
      <span className="font-mono text-[0.625rem] text-muted-foreground">{count}</span>
    </button>
  );
}
