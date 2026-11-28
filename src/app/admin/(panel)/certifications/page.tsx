"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Award, ExternalLink, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Certification } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { PageHeader } from "@/components/admin/page-header";
import { FormDialog } from "@/components/admin/form-dialog";
import { FormField } from "@/components/admin/form-field";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ImageUpload } from "@/components/admin/image-upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";

const schema = z.object({
  title: z.string().trim().min(2, "Title is required").max(180),
  issuer: z.string().trim().min(2, "Issuer is required").max(160),
  issueDate: z.string().min(1, "Issue date is required"),
  expiryDate: z.string().optional(),
  credentialId: z.string().trim().max(120).optional(),
  credentialUrl: z.string().trim().optional(),
  image: z.string().optional(),
  order: z.coerce.number().int().min(0).max(999).optional(),
  isVisible: z.boolean(),
});
type Values = z.infer<typeof schema>;

function toDateInput(value?: string | null) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export default function AdminCertificationsPage() {
  const queryClient = useQueryClient();
  const [dialog, setDialog] = React.useState<{ open: boolean; certification?: Certification }>({
    open: false,
  });
  const [pendingDelete, setPendingDelete] = React.useState<Certification | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "certifications"],
    queryFn: () => apiClient.get<Certification[]>("/certifications?includeHidden=true"),
  });

  const certifications = data ?? [];

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "certifications"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      issuer: "",
      issueDate: "",
      expiryDate: "",
      credentialId: "",
      credentialUrl: "",
      image: "",
      order: 0,
      isVisible: true,
    },
  });

  const openDialog = (certification?: Certification) => {
    if (certification) {
      form.reset({
        title: certification.title,
        issuer: certification.issuer,
        issueDate: toDateInput(certification.issueDate),
        expiryDate: toDateInput(certification.expiryDate),
        credentialId: certification.credentialId ?? "",
        credentialUrl: certification.credentialUrl ?? "",
        image: certification.image ?? "",
        order: certification.order,
        isVisible: certification.isVisible,
      });
    } else {
      form.reset({
        title: "",
        issuer: "",
        issueDate: "",
        expiryDate: "",
        credentialId: "",
        credentialUrl: "",
        image: "",
        order: certifications.length,
        isVisible: true,
      });
    }
    setDialog({ open: true, certification });
  };

  const save = useMutation({
    mutationFn: (values: Values) => {
      const payload = {
        ...values,
        expiryDate: values.expiryDate || "",
        credentialId: values.credentialId || undefined,
        credentialUrl: values.credentialUrl || undefined,
        image: values.image || undefined,
      };
      return dialog.certification
        ? apiClient.patch(`/certifications/${dialog.certification.id}`, payload)
        : apiClient.post("/certifications", payload);
    },
    onSuccess: () => {
      toast.success(dialog.certification ? "Certification updated" : "Certification added");
      setDialog({ open: false });
      invalidate();
    },
    onError: (error) =>
      toast.error("Could not save certification", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const toggleVisibility = useMutation({
    mutationFn: ({ id, isVisible }: { id: string; isVisible: boolean }) =>
      apiClient.patch(`/certifications/${id}`, { isVisible }),
    onSuccess: () => invalidate(),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/certifications/${id}`),
    onSuccess: () => {
      toast.success("Certification deleted");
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
        title="Certifications"
        description="Credentials and courses that back up your expertise."
        actions={
          <Button size="sm" onClick={() => openDialog()}>
            <Plus className="size-3.5" />
            Add certification
          </Button>
        }
      />

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : certifications.length === 0 ? (
          <EmptyState
            icon={<Award className="size-5" />}
            title="No certifications yet"
            description="Add certificates to build credibility on the experience page."
            action={
              <Button size="sm" onClick={() => openDialog()}>
                <Plus className="size-3.5" /> Add certification
              </Button>
            }
            className="border-0 bg-transparent"
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Certification</TableHead>
                <TableHead className="hidden md:table-cell">Issuer</TableHead>
                <TableHead className="hidden sm:table-cell">Issued</TableHead>
                <TableHead>Visible</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {certifications.map((certification) => (
                <TableRow key={certification.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <Award className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[0.8125rem] font-medium text-foreground">
                          {certification.title}
                        </p>
                        {certification.credentialUrl ? (
                          <a
                            href={certification.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[0.6875rem] text-primary hover:underline"
                          >
                            Credential <ExternalLink className="size-2.5" />
                          </a>
                        ) : (
                          <p className="truncate text-[0.6875rem] text-muted-foreground">
                            {certification.credentialId ?? "No credential ID"}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground md:table-cell">
                    {certification.issuer}
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                    {formatDate(certification.issueDate)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={certification.isVisible}
                        onCheckedChange={(checked) =>
                          toggleVisibility.mutate({ id: certification.id, isVisible: checked })
                        }
                        aria-label="Toggle visibility"
                      />
                      {certification.isVisible ? (
                        <Eye className="size-3 text-muted-foreground" />
                      ) : (
                        <EyeOff className="size-3 text-muted-foreground" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end">
                      <Button
                        variant="ghost"
                        size="iconSm"
                        onClick={() => openDialog(certification)}
                        aria-label="Edit"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="iconSm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => setPendingDelete(certification)}
                        aria-label="Delete"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <FormDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog({ open })}
        title={dialog.certification ? "Edit certification" : "Add certification"}
        size="lg"
        onSubmit={form.handleSubmit((values) => save.mutate(values))}
        submitLabel={dialog.certification ? "Save changes" : "Add certification"}
        submitting={save.isPending}
      >
        <FormField
          label="Title"
          htmlFor="title"
          required
          error={form.formState.errors.title?.message}
        >
          <Input id="title" placeholder="AWS Certified Solutions Architect" {...form.register("title")} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Issuer"
            htmlFor="issuer"
            required
            error={form.formState.errors.issuer?.message}
          >
            <Input id="issuer" placeholder="Amazon Web Services" {...form.register("issuer")} />
          </FormField>
          <FormField label="Credential ID" htmlFor="credentialId">
            <Input id="credentialId" placeholder="ABC-123456" {...form.register("credentialId")} />
          </FormField>
          <FormField
            label="Issue date"
            htmlFor="issueDate"
            required
            error={form.formState.errors.issueDate?.message}
          >
            <Input id="issueDate" type="date" {...form.register("issueDate")} />
          </FormField>
          <FormField label="Expiry date" htmlFor="expiryDate">
            <Input id="expiryDate" type="date" {...form.register("expiryDate")} />
          </FormField>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Credential URL" htmlFor="credentialUrl">
            <Input id="credentialUrl" placeholder="https://…" {...form.register("credentialUrl")} />
          </FormField>
          <FormField label="Sort order" htmlFor="order">
            <Input id="order" type="number" min={0} {...form.register("order")} />
          </FormField>
        </div>

        <Controller
          control={form.control}
          name="image"
          render={({ field }) => (
            <ImageUpload
              label="Badge image"
              value={field.value}
              onChange={field.onChange}
              aspect="wide"
            />
          )}
        />

        <Controller
          control={form.control}
          name="isVisible"
          render={({ field }) => (
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <span className="text-[0.8125rem] text-foreground">Visible on the public site</span>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </div>
          )}
        />
      </FormDialog>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`Delete “${pendingDelete?.title ?? ""}”?`}
        description="This certification will be removed from the public site. This cannot be undone."
        confirmLabel="Delete certification"
        onConfirm={async () => {
          if (pendingDelete) await remove.mutateAsync(pendingDelete.id);
        }}
      />
    </div>
  );
}
