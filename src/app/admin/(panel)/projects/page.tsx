"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ExternalLink,
  FolderKanban,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Project } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, mediaUrl, relativeTime } from "@/lib/utils";

const tabs = [
  { label: "All", value: "ALL" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Drafts", value: "DRAFT" },
  { label: "Archived", value: "ARCHIVED" },
];

export default function AdminProjectsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = React.useState("ALL");
  const [search, setSearch] = React.useState("");
  const [debounced, setDebounced] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pendingDelete, setPendingDelete] = React.useState<Project | null>(null);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const query = new URLSearchParams({
    includeDrafts: "true",
    page: String(page),
    limit: "10",
  });
  if (status !== "ALL") query.set("status", status);
  if (debounced) query.set("q", debounced);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "projects", { status, q: debounced, page }],
    queryFn: () => apiClient.getPage<Project>(`/projects?${query.toString()}`),
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const setProjectStatus = useMutation({
    mutationFn: ({ id, next }: { id: string; next: string }) =>
      apiClient.patch(`/projects/${id}/status`, { status: next }),
    onSuccess: () => {
      toast.success("Project updated");
      invalidate();
    },
    onError: (error) =>
      toast.error("Could not update project", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const toggleFeatured = useMutation({
    mutationFn: ({ id, featured }: { id: string; featured: boolean }) =>
      apiClient.patch(`/projects/${id}`, { featured }),
    onSuccess: () => {
      toast.success("Featured flag updated");
      invalidate();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/projects/${id}`),
    onSuccess: () => {
      toast.success("Project deleted");
      setPendingDelete(null);
      invalidate();
    },
    onError: (error) =>
      toast.error("Delete failed", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  return (
    <div>
      <PageHeader
        eyebrow="Content"
        title="Projects"
        description="Case studies shown on the public site. Drafts stay hidden until you publish them."
        actions={
          <>
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search projects"
                className="pl-9"
              />
            </div>
            <Button asChild size="sm">
              <Link href="/admin/projects/new">
                <Plus className="size-3.5" />
                New project
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[0.8125rem] transition-colors",
              status === tab.value
                ? "bg-primary/10 font-medium text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
        {data?.meta && (
          <span className="ml-auto font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted-foreground">
            {data.meta.total} project{data.meta.total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : !data || data.data.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="size-5" />}
            title={debounced ? "No matching projects" : "No projects yet"}
            description={
              debounced
                ? "Try a different search term or clear the filters."
                : "Add your first case study and it will appear on the public site."
            }
            action={
              <Button asChild size="sm">
                <Link href="/admin/projects/new">
                  <Plus className="size-3.5" /> New project
                </Link>
              </Button>
            }
            className="border-0 bg-transparent"
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead className="hidden md:table-cell">Category</TableHead>
                  <TableHead className="hidden lg:table-cell">Updated</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative hidden size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:block">
                          <Image
                            src={mediaUrl(project.thumbnail)}
                            alt=""
                            fill
                            sizes="44px"
                            className="object-cover"
                            unoptimized={project.thumbnail.endsWith(".svg")}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/admin/projects/${project.id}`}
                              className="truncate text-[0.8125rem] font-medium text-foreground hover:text-primary"
                            >
                              {project.title}
                            </Link>
                            {project.featured && (
                              <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
                            )}
                          </div>
                          <p className="truncate font-mono text-[0.625rem] text-muted-foreground">
                            /{project.slug}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {project.category ? (
                        <Badge variant="secondary">{project.category.name}</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                      {relativeTime(project.updatedAt)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={project.status} />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="iconSm" aria-label="Project actions">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/projects/${project.id}`}>
                              <Pencil className="size-4" /> Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/projects/${project.slug}`} target="_blank">
                              <ExternalLink className="size-4" /> View on site
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              toggleFeatured.mutate({
                                id: project.id,
                                featured: !project.featured,
                              })
                            }
                          >
                            <Star className="size-4" />
                            {project.featured ? "Remove from featured" : "Mark as featured"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel>Status</DropdownMenuLabel>
                          {(["PUBLISHED", "DRAFT", "ARCHIVED"] as const).map((next) => (
                            <DropdownMenuItem
                              key={next}
                              disabled={project.status === next}
                              onClick={() => setProjectStatus.mutate({ id: project.id, next })}
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full",
                                  next === "PUBLISHED" && "bg-emerald-500",
                                  next === "DRAFT" && "bg-amber-500",
                                  next === "ARCHIVED" && "bg-slate-400",
                                )}
                              />
                              {next === "PUBLISHED"
                                ? "Published"
                                : next === "DRAFT"
                                  ? "Draft"
                                  : "Archived"}
                            </DropdownMenuItem>
                          ))}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setPendingDelete(project)}
                          >
                            <Trash2 className="size-4 text-destructive" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="border-t border-border px-4 py-3">
              <Pagination
                page={data.meta?.page ?? 1}
                totalPages={data.meta?.totalPages ?? 1}
                total={data.meta?.total}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`Delete “${pendingDelete?.title ?? ""}”?`}
        description="The case study and its content will be permanently removed. This cannot be undone."
        confirmLabel="Delete project"
        onConfirm={async () => {
          if (pendingDelete) await remove.mutateAsync(pendingDelete.id);
        }}
      />
    </div>
  );
}
