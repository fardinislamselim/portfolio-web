"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Briefcase, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Experience } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { PageHeader } from "@/components/admin/page-header";
import { FormDialog } from "@/components/admin/form-dialog";
import { FormField } from "@/components/admin/form-field";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { TagInput } from "@/components/admin/tag-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateRange } from "@/lib/utils";

const schema = z.object({
  company: z.string().trim().min(2, "Company is required").max(140),
  role: z.string().trim().min(2, "Role is required").max(140),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "FREELANCE", "INTERNSHIP"]),
  location: z.string().trim().max(140).optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  current: z.boolean(),
  summary: z.string().trim().max(2000).optional(),
  achievements: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  companyUrl: z.string().trim().optional(),
  order: z.coerce.number().int().min(0).max(999).optional(),
  isVisible: z.boolean(),
});
type Values = z.infer<typeof schema>;

const employmentTypes = [
  { value: "FULL_TIME", label: "Full-time" },
  { value: "PART_TIME", label: "Part-time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "FREELANCE", label: "Freelance" },
  { value: "INTERNSHIP", label: "Internship" },
];

function toDateInput(value?: string | null) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export default function AdminExperiencePage() {
  const queryClient = useQueryClient();
  const [dialog, setDialog] = React.useState<{ open: boolean; experience?: Experience }>({ open: false });
  const [pendingDelete, setPendingDelete] = React.useState<Experience | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "experiences"],
    queryFn: () => apiClient.get<Experience[]>("/experiences?includeHidden=true"),
  });

  const experiences = data ?? [];

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "experiences"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      company: "",
      role: "",
      employmentType: "FULL_TIME",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      summary: "",
      achievements: [],
      technologies: [],
      companyUrl: "",
      order: 0,
      isVisible: true,
    },
  });

  const current = form.watch("current");

  const openDialog = (experience?: Experience) => {
    if (experience) {
      form.reset({
        company: experience.company,
        role: experience.role,
        employmentType: experience.employmentType,
        location: experience.location ?? "",
        startDate: toDateInput(experience.startDate),
        endDate: toDateInput(experience.endDate),
        current: experience.current,
        summary: experience.summary ?? "",
        achievements: experience.achievements,
        technologies: experience.technologies,
        companyUrl: experience.companyUrl ?? "",
        order: experience.order,
        isVisible: experience.isVisible,
      });
    } else {
      form.reset({
        company: "",
        role: "",
        employmentType: "FULL_TIME",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        summary: "",
        achievements: [],
        technologies: [],
        companyUrl: "",
        order: experiences.length,
        isVisible: true,
      });
    }
    setDialog({ open: true, experience });
  };

  const save = useMutation({
    mutationFn: (values: Values) => {
      const payload = {
        ...values,
        endDate: values.current ? "" : values.endDate || "",
        location: values.location || undefined,
        summary: values.summary || undefined,
        companyUrl: values.companyUrl || undefined,
        achievements: values.achievements ?? [],
        technologies: values.technologies ?? [],
      };
      return dialog.experience
        ? apiClient.patch(`/experiences/${dialog.experience.id}`, payload)
        : apiClient.post("/experiences", payload);
    },
    onSuccess: () => {
      toast.success(dialog.experience ? "Experience updated" : "Experience added");
      setDialog({ open: false });
      invalidate();
    },
    onError: (error) =>
      toast.error("Could not save experience", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const toggleVisibility = useMutation({
    mutationFn: ({ id, isVisible }: { id: string; isVisible: boolean }) =>
      apiClient.patch(`/experiences/${id}`, { isVisible }),
    onSuccess: () => invalidate(),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/experiences/${id}`),
    onSuccess: () => {
      toast.success("Experience deleted");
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
        title="Experience"
        description="Your professional timeline. Order controls the sequence on the public page."
        actions={
          <Button size="sm" onClick={() => openDialog()}>
            <Plus className="size-3.5" />
            Add experience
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
        ) : experiences.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="size-5" />}
            title="No experience entries"
            description="Add your roles so visitors can see where you've worked."
            action={
              <Button size="sm" onClick={() => openDialog()}>
                <Plus className="size-3.5" /> Add experience
              </Button>
            }
            className="border-0 bg-transparent"
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead className="hidden sm:table-cell">Period</TableHead>
                <TableHead>Visible</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {experiences.map((experience) => (
                <TableRow key={experience.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-[0.625rem] font-semibold text-muted-foreground">
                        {experience.company.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[0.8125rem] font-medium text-foreground">
                          {experience.role}
                        </p>
                        <p className="truncate text-[0.6875rem] text-muted-foreground">
                          {experience.company}
                          {experience.location ? ` · ${experience.location}` : ""}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge variant="secondary">
                      {employmentTypes.find((type) => type.value === experience.employmentType)?.label ??
                        experience.employmentType}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                    {formatDateRange(experience.startDate, experience.endDate, experience.current)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={experience.isVisible}
                        onCheckedChange={(checked) =>
                          toggleVisibility.mutate({ id: experience.id, isVisible: checked })
                        }
                        aria-label="Toggle visibility"
                      />
                      {experience.isVisible ? (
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
                        onClick={() => openDialog(experience)}
                        aria-label="Edit"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="iconSm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => setPendingDelete(experience)}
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
        title={dialog.experience ? "Edit experience" : "Add experience"}
        size="lg"
        onSubmit={form.handleSubmit((values) => save.mutate(values))}
        submitLabel={dialog.experience ? "Save changes" : "Add experience"}
        submitting={save.isPending}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Role" htmlFor="role" required error={form.formState.errors.role?.message}>
            <Input id="role" placeholder="Full Stack Developer" {...form.register("role")} />
          </FormField>
          <FormField
            label="Company"
            htmlFor="company"
            required
            error={form.formState.errors.company?.message}
          >
            <Input id="company" placeholder="Nexora Studio" {...form.register("company")} />
          </FormField>
          <FormField label="Employment type" htmlFor="employmentType">
            <Select id="employmentType" {...form.register("employmentType")}>
              {employmentTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Select>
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
          <FormField label="End date" htmlFor="endDate" hint={current ? "Current role" : undefined}>
            <Input id="endDate" type="date" disabled={current} {...form.register("endDate")} />
          </FormField>
        </div>

        <Controller
          control={form.control}
          name="current"
          render={({ field }) => (
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <span className="text-[0.8125rem] text-foreground">I currently work here</span>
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

        <FormField label="Summary" htmlFor="summary">
          <Textarea
            id="summary"
            rows={3}
            placeholder="A short description of the role and team."
            {...form.register("summary")}
          />
        </FormField>

        <FormField label="Achievements" hint="Press Enter to add">
          <Controller
            control={form.control}
            name="achievements"
            render={({ field }) => (
              <TagInput
                value={field.value ?? []}
                onChange={field.onChange}
                placeholder="Cut page load from 4.2s to 1.6s"
              />
            )}
          />
        </FormField>

        <FormField label="Technologies" hint="Press Enter to add">
          <Controller
            control={form.control}
            name="technologies"
            render={({ field }) => (
              <TagInput
                value={field.value ?? []}
                onChange={field.onChange}
                placeholder="React, Node.js…"
              />
            )}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Company URL" htmlFor="companyUrl">
            <Input id="companyUrl" placeholder="https://…" {...form.register("companyUrl")} />
          </FormField>
          <FormField label="Sort order" htmlFor="order">
            <Input id="order" type="number" min={0} {...form.register("order")} />
          </FormField>
        </div>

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
        title={`Delete the ${pendingDelete?.role ?? ""} role?`}
        description="This entry will be removed from the public timeline. This cannot be undone."
        confirmLabel="Delete entry"
        onConfirm={async () => {
          if (pendingDelete) await remove.mutateAsync(pendingDelete.id);
        }}
      />
    </div>
  );
}
