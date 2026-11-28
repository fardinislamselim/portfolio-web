"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Service } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { PageHeader } from "@/components/admin/page-header";
import { FormDialog } from "@/components/admin/form-dialog";
import { FormField } from "@/components/admin/form-field";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { TagInput } from "@/components/admin/tag-input";
import { TechIcon } from "@/components/site/tech-icon";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const schema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().min(20, "Write at least 20 characters").max(600),
  longDescription: z.string().trim().max(4000).optional(),
  icon: z.string().trim().min(1, "Icon is required").max(60),
  features: z.array(z.string()).optional(),
  startingPrice: z.string().trim().max(60).optional(),
  order: z.coerce.number().int().min(0).max(999).optional(),
  isVisible: z.boolean(),
});

type Values = z.infer<typeof schema>;

const iconOptions = [
  { value: "code", label: "Code" },
  { value: "layers", label: "Full-stack / Layers" },
  { value: "layout", label: "UI / Layout" },
  { value: "server", label: "Backend / Server" },
  { value: "api", label: "API / Braces" },
  { value: "database", label: "Database" },
  { value: "gauge", label: "Performance" },
  { value: "shield", label: "Security / Audit" },
  { value: "smartphone", label: "Mobile / Responsive" },
  { value: "ci", label: "Workflow / DevOps" },
  { value: "a11y", label: "Accessibility" },
  { value: "wrench", label: "Maintenance" },
  { value: "figma", label: "Design / Figma" },
  { value: "nextjs", label: "Next.js" },
  { value: "react", label: "React" },
  { value: "node", label: "Node.js" },
  { value: "typescript", label: "TypeScript" },
];

export default function AdminServicesPage() {
  const queryClient = useQueryClient();
  const [dialog, setDialog] = React.useState<{ open: boolean; service?: Service }>({ open: false });
  const [pendingDelete, setPendingDelete] = React.useState<Service | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "services"],
    queryFn: () => apiClient.get<Service[]>("/services?includeHidden=true"),
  });

  const services = data ?? [];

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      longDescription: "",
      icon: "code",
      features: [],
      startingPrice: "",
      order: 0,
      isVisible: true,
    },
  });

  const selectedIcon = form.watch("icon");

  const openDialog = (service?: Service) => {
    if (service) {
      form.reset({
        title: service.title,
        slug: service.slug,
        description: service.description,
        longDescription: service.longDescription ?? "",
        icon: service.icon || "code",
        features: service.features,
        startingPrice: service.startingPrice ?? "",
        order: service.order,
        isVisible: service.isVisible,
      });
    } else {
      form.reset({
        title: "",
        slug: "",
        description: "",
        longDescription: "",
        icon: "code",
        features: [],
        startingPrice: "",
        order: services.length,
        isVisible: true,
      });
    }
    setDialog({ open: true, service });
  };

  const save = useMutation({
    mutationFn: (values: Values) => {
      const payload = {
        ...values,
        slug: values.slug || undefined,
        longDescription: values.longDescription || undefined,
        startingPrice: values.startingPrice || undefined,
        features: values.features ?? [],
      };
      return dialog.service
        ? apiClient.patch(`/services/${dialog.service.id}`, payload)
        : apiClient.post("/services", payload);
    },
    onSuccess: () => {
      toast.success(dialog.service ? "Service updated" : "Service added");
      setDialog({ open: false });
      invalidate();
    },
    onError: (error) =>
      toast.error("Could not save service", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const toggleVisibility = useMutation({
    mutationFn: ({ id, isVisible }: { id: string; isVisible: boolean }) =>
      apiClient.patch(`/services/${id}`, { isVisible }),
    onSuccess: () => invalidate(),
    onError: (error) =>
      toast.error("Could not update visibility", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/services/${id}`),
    onSuccess: () => {
      toast.success("Service deleted");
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
        title="Services"
        description="Offerings displayed on the public services page. Order controls the card sequence."
        actions={
          <Button size="sm" onClick={() => openDialog()}>
            <Plus className="size-3.5" />
            Add service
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
        ) : services.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="size-5" />}
            title="No services yet"
            description="Add the services you offer so clients know how to work with you."
            action={
              <Button size="sm" onClick={() => openDialog()}>
                <Plus className="size-3.5" /> Add service
              </Button>
            }
            className="border-0 bg-transparent"
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-full">Service</TableHead>
                <TableHead className="hidden whitespace-nowrap md:table-cell">Starting price</TableHead>
                <TableHead className="hidden whitespace-nowrap lg:table-cell">Features</TableHead>
                <TableHead>Visible</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <TechIcon name={service.icon} className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[0.8125rem] font-medium text-foreground">
                          {service.title}
                        </p>
                        <p className="max-w-[38ch] truncate text-[0.6875rem] text-muted-foreground">
                          {service.description}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-xs text-muted-foreground md:table-cell">
                    {service.startingPrice ?? "Let's scope it"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <Badge variant="secondary">
                      {service.features.length} {service.features.length === 1 ? "item" : "items"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={service.isVisible}
                        onCheckedChange={(checked) =>
                          toggleVisibility.mutate({ id: service.id, isVisible: checked })
                        }
                        aria-label="Toggle visibility"
                      />
                      {service.isVisible ? (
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
                        onClick={() => openDialog(service)}
                        aria-label="Edit service"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="iconSm"
                        onClick={() => setPendingDelete(service)}
                        aria-label="Delete service"
                        className="text-muted-foreground hover:text-destructive"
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
        title={dialog.service ? "Edit service" : "Add service"}
        description="Define a service offering, deliverables, and pricing."
        size="lg"
        submitLabel={dialog.service ? "Save changes" : "Add service"}
        submitting={save.isPending}
        onSubmit={form.handleSubmit((values) => save.mutate(values))}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Title" required error={form.formState.errors.title?.message}>
            <Input {...form.register("title")} placeholder="Full-Stack Product Build" />
          </FormField>
          <FormField
            label="Slug"
            hint="Auto-generated if blank"
            error={form.formState.errors.slug?.message}
          >
            <Input {...form.register("slug")} placeholder="full-stack-product-build" />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Icon" required error={form.formState.errors.icon?.message}>
            <div className="flex items-center gap-2">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-input bg-muted/40 text-foreground">
                <TechIcon name={selectedIcon} className="size-4" />
              </span>
              <Select {...form.register("icon")}>
                {iconOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </FormField>
          <FormField label="Starting price" error={form.formState.errors.startingPrice?.message}>
            <Input {...form.register("startingPrice")} placeholder="$2,500 or Custom" />
          </FormField>
          <FormField label="Order" error={form.formState.errors.order?.message}>
            <Input type="number" {...form.register("order")} />
          </FormField>
        </div>

        <FormField
          label="Short description"
          required
          hint="20–600 characters"
          error={form.formState.errors.description?.message}
        >
          <Textarea
            rows={3}
            {...form.register("description")}
            placeholder="End-to-end web application development from architecture and API design to polished UI."
          />
        </FormField>

        <FormField
          label="Long description"
          hint="Optional"
          error={form.formState.errors.longDescription?.message}
        >
          <Textarea
            rows={4}
            {...form.register("longDescription")}
            placeholder="More context on process, ideal engagement length, and technical scope…"
          />
        </FormField>

        <FormField label="Included features" hint="Press Enter after each">
          <Controller
            control={form.control}
            name="features"
            render={({ field }) => (
              <TagInput
                value={field.value ?? []}
                onChange={field.onChange}
                placeholder="TypeScript & Next.js, REST API, Deployment…"
              />
            )}
          />
        </FormField>

        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2.5">
          <div>
            <p className="text-xs font-medium text-foreground">Visible on site</p>
            <p className="text-[0.6875rem] text-muted-foreground">
              Hide drafts or paused offerings without deleting them.
            </p>
          </div>
          <Controller
            control={form.control}
            name="isVisible"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>
      </FormDialog>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete service?"
        description={pendingDelete ? `This permanently removes "${pendingDelete.title}".` : undefined}
        confirmLabel="Delete"
        onConfirm={async () => {
          if (pendingDelete) await remove.mutateAsync(pendingDelete.id);
        }}
      />
    </div>
  );
}
