"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ExternalLink,
  MoreHorizontal,
  Newspaper,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Blog } from "@/types";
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
import { cn, formatDate, mediaUrl } from "@/lib/utils";

const tabs = [
  { label: "All", value: "ALL" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Drafts", value: "DRAFT" },
  { label: "Archived", value: "ARCHIVED" },
];

export default function AdminBlogPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = React.useState("ALL");
  const [search, setSearch] = React.useState("");
  const [debounced, setDebounced] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pendingDelete, setPendingDelete] = React.useState<Blog | null>(null);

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
    queryKey: ["admin", "blogs", { status, q: debounced, page }],
    queryFn: () => apiClient.getPage<Blog>(`/blogs?${query.toString()}`),
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "blogs"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const setBlogStatus = useMutation({
    mutationFn: ({ id, next }: { id: string; next: string }) =>
      apiClient.patch(`/blogs/${id}/status`, { status: next }),
    onSuccess: () => {
      toast.success("Article updated");
      invalidate();
    },
    onError: (error) =>
      toast.error("Could not update article", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const toggleFeatured = useMutation({
    mutationFn: ({ id, featured }: { id: string; featured: boolean }) =>
      apiClient.patch(`/blogs/${id}`, { featured }),
    onSuccess: () => {
      toast.success("Featured flag updated");
      invalidate();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/blogs/${id}`),
    onSuccess: () => {
      toast.success("Article deleted");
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
        title="Writing"
        description="Long-form articles, notes and tutorials. Drafts stay private until published."
        actions={
          <>
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search articles"
                className="pl-9"
              />
            </div>
            <Button asChild size="sm">
              <Link href="/admin/blog/new">
                <Plus className="size-3.5" />
                New article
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
            {data.meta.total} article{data.meta.total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : !data || data.data.length === 0 ? (
          <EmptyState
            icon={<Newspaper className="size-5" />}
            title={debounced ? "No matching articles" : "No articles yet"}
            description={
              debounced
                ? "Try a different search term."
                : "Write your first article — it will appear on the public blog."
            }
            action={
              <Button asChild size="sm">
                <Link href="/admin/blog/new">
                  <Plus className="size-3.5" /> New article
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
                  <TableHead>Article</TableHead>
                  <TableHead className="hidden md:table-cell">Category</TableHead>
                  <TableHead className="hidden lg:table-cell">Published</TableHead>
                  <TableHead className="hidden sm:table-cell">Views</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative hidden h-11 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted sm:block">
                          <Image
                            src={mediaUrl(post.coverImage)}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-cover"
                            unoptimized={post.coverImage?.endsWith(".svg")}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/admin/blog/${post.id}`}
                              className="line-clamp-1 text-[0.8125rem] font-medium text-foreground hover:text-primary"
                            >
                              {post.title}
                            </Link>
                            {post.featured && (
                              <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
                            )}
                          </div>
                          <p className="truncate font-mono text-[0.625rem] text-muted-foreground">
                            /{post.slug}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {post.category ? (
                        <Badge variant="secondary">{post.category.name}</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                      {post.publishedAt ? formatDate(post.publishedAt) : "Not published"}
                    </TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                      {post.views.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={post.status} />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="iconSm" aria-label="Article actions">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/blog/${post.id}`}>
                              <Pencil className="size-4" /> Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/blog/${post.slug}`} target="_blank">
                              <ExternalLink className="size-4" /> View on site
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              toggleFeatured.mutate({ id: post.id, featured: !post.featured })
                            }
                          >
                            <Star className="size-4" />
                            {post.featured ? "Remove from featured" : "Mark as featured"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel>Status</DropdownMenuLabel>
                          {(["PUBLISHED", "DRAFT", "ARCHIVED"] as const).map((next) => (
                            <DropdownMenuItem
                              key={next}
                              disabled={post.status === next}
                              onClick={() => setBlogStatus.mutate({ id: post.id, next })}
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
                            onClick={() => setPendingDelete(post)}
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
        description="The article and its content will be permanently removed. This cannot be undone."
        confirmLabel="Delete article"
        onConfirm={async () => {
          if (pendingDelete) await remove.mutateAsync(pendingDelete.id);
        }}
      />
    </div>
  );
}
