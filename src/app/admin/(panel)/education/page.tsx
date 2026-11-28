"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Education } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { PageHeader } from "@/components/admin/page-header";
import { FormDialog } from "@/components/admin/form-dialog";
import { FormField } from "@/components/admin/form-field";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ImageUpload } from "@/components/admin/image-upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateRange } from "@/lib/utils";

const schema = z.object({
  institution: z.string().trim().min(2, "Institution is required").max(160),
  degree: z.string().trim().min(2, "Degree is required").max(160),
  field: z.string().trim().min(2, "Field of study is required").max(160),
  location: z.string().trim().max(140).optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  current: z.boolean(),
  grade: z.string().trim().max(60).optional(),
  description: z.string().trim().max(2000).optional(),
  logo: z.string().optional(),
  order: z.coerce.number().int().min(0).max(999).optional(),
  isVisible: z.boolean(),
});
type Values = z.infer<typeof schema>;

function toDateInput(value?: string | null) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export default function AdminEducationPage() {
  const queryClient = useQueryClient();
  const [dialog, setDialog] = React.useState<{ open: boolean; education?: Education }>({ open: false });
  const [pendingDelete, setPendingDelete] = React.useState<Education | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "educations"],
    queryFn: () => apiClient.get<Education[]>("/educations?includeHidden=true"),
  });

  const educations = data ?? [];

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "educations"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      institution: "",
      degree: "",
      field: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      grade: "",
      description: "",
      logo: "",
      order: 0,
      isVisible: true,
    },
  });

  const current = form.watch("current");

  const openDialog = (education?: Education) => {
    if (education) {
      form.reset({
        institution: education.institution,
        degree: education.degree,
        field: education.field,
        location: education.location ?? "",
        startDate: toDateInput(education.startDate),
        endDate: toDateInput(education.endDate),
        current: education.current,
        grade: education.grade ?? "",
        description: education.description ?? "",
        logo: education.logo ?? "",
        order: education.order,
        isVisible: education.isVisible,
      });
    } else {
      form.reset({
        institution: "",
        degree: "",
        field: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        grade: "",
        description: "",
        logo: "",
        order: educations.length,
        isVisible: true,
      });
    }
    setDialog({ open: true, education });
  };

  const save = useMutation({
    mutationFn: (values: Values) => {
      const payload = {
        ...values,
        endDate: values.current ? "" : values.endDate || "",
        location: values.location || undefined,
        grade: values.grade || undefined,
        description: values.description || undefined,
        logo: values.logo || undefined,
      };
      return dialog.education
        ? apiClient.patch(`/educations/${dialog.education.id}`, payload)
        : apiClient.post("/educations", payload);
    },
    onSuccess: () => {
      toast.success(dialog.education ? "Education updated" : "Education added");
      setDialog({ open: false });
      invalidate();
    },
    onError: (error) =>
      toast.error("Could not save education", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const toggleVisibility = useMutation({
    mutationFn: ({ id, isVisible }: { id: string; isVisible: boolean }) =>
      apiClient.patch(`/educations/${id}`, { isVisible }),
    onSuccess: () => invalidate(),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/educations/${id}`),
    onSuccess: () => {
      toast.success("Education deleted");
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
        title="Education"
        description="Degrees and academic background shown on the experience page."
        actions={
          <Button size="sm" onClick={() => openDialog()}>
            <Plus className="size-3.5" />
            Add education
          </Button>
        }
      />

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : educations.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="size-5" />}
            title="No education entries"
            description="Add your degrees to complete the academic section."
            action={
              <Button size="sm" onClick={() => openDialog()}>
                <Plus className="size-3.5" /> Add education
              </Button>
            }
            className="border-0 bg-transparent"
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Qualification</TableHead>
                <TableHead className="hidden md:table-cell">Field</TableHead>
                <TableHead className="hidden sm:table-cell">Period</TableHead>
                <TableHead>Visible</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {educations.map((education) => (
                <TableRow key={education.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-[0.625rem] font-semibold text-muted-foreground">
                        {education.institution.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[0.8125rem] font-medium text-foreground">
                          {education.degree}
                        </p>
                        <p className="truncate text-[0.6875rem] text-muted-foreground">
                          {education.institution}
                          {education.location ? ` · ${education.location}` : ""}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground md:table-cell">
                    {education.field}
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                    {formatDateRange(education.startDate, education.endDate, education.current)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={education.isVisible}
                        onCheckedChange={(checked) =>
                          toggleVisibility.mutate({ id: education.id, isVisible: checked })
                        }
                        aria-label="Toggle visibility"
                      />
                      {education.isVisible ? (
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
                        onClick={() => openDialog(education)}
                        aria-label="Edit"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="iconSm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => setPendingDelete(education)}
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
        title={dialog.education ? "Edit education" : "Add education"}
        size="lg"
        onSubmit={form.handleSubmit((values) => save.mutate(values))}
        submitLabel={dialog.education ? "Save changes" : "Add education"}
        submitting={save.isPending}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Degree"
            htmlFor="degree"
            required
            error={form.formState.errors.degree?.message}
          >
            <Input id="degree" placeholder="B.Sc. in Computer Science" {...form.register("degree")} />
          </FormField>
          <FormField
            label="Institution"
            htmlFor="institution"
            required
            error={form.formState.errors.institution?.message}
          >
            <Input
              id="institution"
              placeholder="University of Dhaka"
              {...form.register("institution")}
            />
          </FormField>
          <FormField label="Field of study" htmlFor="field" required error={form.formState.errors.field?.message}>
            <Input id="field" placeholder="Computer Science & Engineering" {...form.register("field")} />
          </FormField>
          <FormField label="Location" htmlFor="location">
            <Input id="location" placeholder="Dhaka, Bangladesh" {...form.register("location")} />
          </FormField>
          <FormField
            label="Start date"
            htmlFor="startDate"
            required
            error={form.formState.errors.startDate?.message}
          >
            <Input id="startDate" type="date" {...form.register("startDate")} />
          </FormField>
          <FormField label="End date" htmlFor="endDate" hint={current ? "Currently studying" : undefined}>
            <Input id="endDate" type="date" disabled={current} {...form.register("endDate")} />
          </FormField>
          <FormField label="Grade / GPA" htmlFor="grade">
            <Input id="grade" placeholder="3.85 / 4.00" {...form.register("grade")} />
          </FormField>
          <FormField label="Sort order" htmlFor="order">
            <Input id="order" type="number" min={0} {...form.register("order")} />
          </FormField>
        </div>

        <Controller
          control={form.control}
          name="current"
          render={({ field }) => (
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <span className="text-[0.8125rem] text-foreground">I am currently studying here</span>
              <Switch
                checked={field.value}
                onCheckedChange={(checked) => {
                  field.onChange(checked);
                  if (checked) form.setValue("endDate", "");
                }}
              />
            </div>
          )}
        />

        <FormField label="Description" htmlFor="description">
          <Textarea
            id="description"
            rows={3}
            placeholder="Thesis, notable coursework or achievements."
            {...form.register("description")}
          />
        </FormField>

        <Controller
          control={form.control}
          name="logo"
          render={({ field }) => (
            <ImageUpload
              label="Institution logo"
              value={field.value}
              onChange={field.onChange}
              aspect="square"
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
        title={`Delete the ${pendingDelete?.degree ?? ""} entry?`}
        description="This qualification will be removed from the public timeline. This cannot be undone."
        confirmLabel="Delete entry"
        onConfirm={async () => {
          if (pendingDelete) await remove.mutateAsync(pendingDelete.id);
        }}
      />
    </div>
  );
}
