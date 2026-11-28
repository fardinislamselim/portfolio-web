"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import type { Blog, Category } from "@/types";
import { apiClient } from "@/lib/api-client";
import { BlogEditor } from "@/components/admin/blog-editor";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);

  const postQuery = useQuery({
    queryKey: ["admin", "blog", id],
    queryFn: () => apiClient.get<Blog>(`/blogs/admin/${id}`),
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: () => apiClient.get<Category[]>("/categories"),
  });

  if (postQuery.isLoading || categoriesQuery.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-96 rounded-xl" />
          </div>
          <div className="space-y-5">
            <Skeleton className="h-56 rounded-xl" />
            <Skeleton className="h-52 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (postQuery.isError || !postQuery.data) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <p className="text-sm font-medium text-destructive">Article could not be loaded.</p>
        <Button variant="outline" size="sm" className="mt-4" asChild>
          <Link href="/admin/blog">
            <ArrowLeft className="size-3.5" /> Back to writing
          </Link>
        </Button>
      </div>
    );
  }

  return <BlogEditor post={postQuery.data} categories={categoriesQuery.data ?? []} />;
}
