"use client";

import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  Mail,
  MailOpen,
  Reply,
  Search,
  Trash2,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Message, MessageStatus } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, formatDate, relativeTime } from "@/lib/utils";

const tabs: { label: string; value: string }[] = [
  { label: "All", value: "ALL" },
  { label: "Unread", value: "UNREAD" },
  { label: "Read", value: "READ" },
  { label: "Archived", value: "ARCHIVED" },
];

export default function AdminMessagesPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = React.useState("ALL");
  const [search, setSearch] = React.useState("");
  const [debounced, setDebounced] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<Message | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<Message | null>(null);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const query = new URLSearchParams({ page: String(page), limit: "12" });
  if (status !== "ALL") query.set("status", status);
  if (debounced) query.set("q", debounced);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "messages", { status, q: debounced, page }],
    queryFn: () => apiClient.getPage<Message>(`/messages?${query.toString()}`),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, next }: { id: string; next: MessageStatus }) =>
      apiClient.patch(`/messages/${id}/status`, { status: next }),
    onSuccess: (_result, variables) => {
      toast.success(
        variables.next === "READ"
          ? "Marked as read"
          : variables.next === "UNREAD"
            ? "Marked as unread"
            : variables.next === "ARCHIVED"
              ? "Message archived"
              : "Message updated",
      );
      void queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      setSelected((current) =>
        current && current.id === variables.id ? { ...current, status: variables.next } : current,
      );
    },
    onError: (error) =>
      toast.error("Update failed", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/messages/${id}`),
    onSuccess: () => {
      toast.success("Message deleted");
      void queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      setSelected(null);
      setPendingDelete(null);
    },
    onError: (error) =>
      toast.error("Delete failed", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const openMessage = (message: Message) => {
    setSelected(message);
    if (message.status === "UNREAD") {
      updateStatus.mutate({ id: message.id, next: "READ" });
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Inbox"
        title="Messages"
        description="Enquiries from the contact form. Opening a message marks it as read."
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, subject"
              className="pl-9"
            />
          </div>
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
            {data.meta.total} message{data.meta.total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : !data || data.data.length === 0 ? (
          <EmptyState
            icon={<Mail className="size-5" />}
            title="No messages here"
            description={
              debounced
                ? "No messages match your search. Try a different term."
                : "When someone submits the contact form, the message lands here."
            }
            className="border-0 bg-transparent"
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[220px]">From</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead className="hidden w-[120px] lg:table-cell">Received</TableHead>
                  <TableHead className="w-[100px]">Status</TableHead>
                  <TableHead className="w-[120px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((message) => (
                  <TableRow
                    key={message.id}
                    className="cursor-pointer"
                    onClick={() => openMessage(message)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full text-[0.625rem] font-semibold",
                            message.status === "UNREAD"
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          {message.name.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "truncate text-[0.8125rem]",
                              message.status === "UNREAD"
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground/90",
                            )}
                          >
                            {message.name}
                          </p>
                          <p className="truncate text-[0.6875rem] text-muted-foreground">
                            {message.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p
                        className={cn(
                          "truncate text-[0.8125rem]",
                          message.status === "UNREAD" ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {message.subject}
                      </p>
                      <p className="mt-0.5 truncate text-[0.6875rem] text-muted-foreground/70">
                        {message.message.slice(0, 80)}
                      </p>
                    </TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                      {relativeTime(message.createdAt)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={message.status} />
                    </TableCell>
                    <TableCell onClick={(event) => event.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="iconSm"
                          onClick={() => openMessage(message)}
                          aria-label="Open message"
                        >
                          {message.status === "UNREAD" ? (
                            <Mail className="size-3.5" />
                          ) : (
                            <MailOpen className="size-3.5" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="iconSm"
                          aria-label={
                            message.status === "ARCHIVED" ? "Restore message" : "Archive message"
                          }
                          onClick={() =>
                            updateStatus.mutate({
                              id: message.id,
                              next: message.status === "ARCHIVED" ? "READ" : "ARCHIVED",
                            })
                          }
                        >
                          {message.status === "ARCHIVED" ? (
                            <ArchiveRestore className="size-3.5" />
                          ) : (
                            <Archive className="size-3.5" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="iconSm"
                          aria-label="Delete message"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => setPendingDelete(message)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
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

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.status} />
                  <span className="text-[0.6875rem] text-muted-foreground">
                    {formatDate(selected.createdAt, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <DialogTitle className="mt-1 text-xl">{selected.subject}</DialogTitle>
                <DialogDescription>
                  From <span className="font-medium text-foreground">{selected.name}</span> ·{" "}
                  <a href={`mailto:${selected.email}`} className="text-primary hover:underline">
                    {selected.email}
                  </a>
                </DialogDescription>
              </DialogHeader>

              <div className="mt-2 whitespace-pre-wrap rounded-xl border border-border bg-muted/30 p-4 text-sm leading-relaxed text-foreground">
                {selected.message}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <a href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}>
                      <Reply className="size-3.5" />
                      Reply
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateStatus.mutate({
                        id: selected.id,
                        next: selected.status === "ARCHIVED" ? "READ" : "ARCHIVED",
                      })
                    }
                  >
                    {selected.status === "ARCHIVED" ? (
                      <>
                        <ArchiveRestore className="size-3.5" /> Restore
                      </>
                    ) : (
                      <>
                        <Archive className="size-3.5" /> Archive
                      </>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      updateStatus.mutate({
                        id: selected.id,
                        next: selected.status === "UNREAD" ? "READ" : "UNREAD",
                      })
                    }
                  >
                    <MailOpen className="size-3.5" />
                    Mark {selected.status === "UNREAD" ? "read" : "unread"}
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setPendingDelete(selected)}
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete this message?"
        description="This permanently removes the message from the inbox. This cannot be undone."
        confirmLabel="Delete message"
        onConfirm={async () => {
          if (pendingDelete) await remove.mutateAsync(pendingDelete.id);
        }}
      />
    </div>
  );
}
