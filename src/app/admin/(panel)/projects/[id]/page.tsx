"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import type { Category, Project } from "@/types";
import { apiClient } from "@/lib/api-client";
import { ProjectEditor } from "@/components/admin/project-editor";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);

  const projectQuery = useQuery({
    queryKey: ["admin", "project", id],
    queryFn: () => apiClient.get<Project>(`/projects/admin/${id}`),
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: () => apiClient.get<Category[]>("/categories"),
  });

  if (projectQuery.isLoading || categoriesQuery.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
          <div className="space-y-5">
            <Skeleton className="h-56 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (projectQuery.isError || !projectQuery.data) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <p className="text-sm font-medium text-destructive">Project could not be loaded.</p>
        <Button variant="outline" size="sm" className="mt-4" asChild>
          <Link href="/admin/projects">
            <ArrowLeft className="size-3.5" /> Back to projects
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <ProjectEditor project={projectQuery.data} categories={categoriesQuery.data ?? []} />
  );
}
