"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Pencil, Plus, Trash2, Wrench } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Skill, SkillCategory } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { PageHeader } from "@/components/admin/page-header";
import { FormDialog } from "@/components/admin/form-dialog";
import { FormField } from "@/components/admin/form-field";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { TechIcon } from "@/components/site/tech-icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const skillSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  categoryId: z.string().min(1, "Choose a category"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
  percentage: z.coerce.number().int().min(0).max(100),
  years: z.coerce.number().int().min(0).max(60).optional(),
  icon: z.string().trim().max(60).optional(),
  description: z.string().trim().max(300).optional(),
  isVisible: z.boolean(),
  order: z.coerce.number().int().min(0).max(999).optional(),
});
type SkillValues = z.infer<typeof skillSchema>;

const categorySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  description: z.string().trim().max(300).optional(),
  icon: z.string().trim().max(60).optional(),
  order: z.coerce.number().int().min(0).max(999).optional(),
});
type CategoryValues = z.infer<typeof categorySchema>;

const levels = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
  { value: "EXPERT", label: "Expert" },
];

export default function AdminSkillsPage() {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
  const [skillDialog, setSkillDialog] = React.useState<{ open: boolean; skill?: Skill }>({ open: false });
  const [categoryDialog, setCategoryDialog] = React.useState<{ open: boolean; category?: SkillCategory }>({
    open: false,
  });
  const [pendingDelete, setPendingDelete] = React.useState<
    { type: "skill" | "category"; id: string; name: string } | null
  >(null);

  const categoriesQuery = useQuery({
    queryKey: ["admin", "skill-categories"],
    queryFn: () => apiClient.get<SkillCategory[]>("/skills/categories?includeHidden=true"),
  });

  const skillsQuery = useQuery({
    queryKey: ["admin", "skills"],
    queryFn: () => apiClient.get<Skill[]>("/skills?includeHidden=true"),
  });

  const categories = categoriesQuery.data ?? [];
  const skills = skillsQuery.data ?? [];
  const activeCategory =
    categories.find((category) => category.id === selectedCategory) ?? categories[0];

  React.useEffect(() => {
    if (!selectedCategory && categories[0]) setSelectedCategory(categories[0].id);
  }, [categories, selectedCategory]);

  const categorySkills = activeCategory
    ? skills.filter((skill) => skill.categoryId === activeCategory.id)
    : [];

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "skills"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "skill-categories"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const skillForm = useForm<SkillValues>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      name: "",
      categoryId: "",
      level: "INTERMEDIATE",
      percentage: 75,
      years: undefined,
      icon: "",
      description: "",
      isVisible: true,
      order: 0,
    },
  });

  const categoryForm = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", icon: "", order: 0 },
  });

  const openSkillDialog = (skill?: Skill) => {
    if (skill) {
      skillForm.reset({
        name: skill.name,
        categoryId: skill.categoryId,
        level: skill.level,
        percentage: skill.percentage,
        years: skill.years ?? undefined,
        icon: skill.icon ?? "",
        description: skill.description ?? "",
        isVisible: skill.isVisible,
        order: skill.order,
      });
    } else {
      skillForm.reset({
        name: "",
        categoryId: activeCategory?.id ?? "",
        level: "INTERMEDIATE",
        percentage: 75,
        years: undefined,
        icon: "",
        description: "",
        isVisible: true,
        order: categorySkills.length,
      });
    }
    setSkillDialog({ open: true, skill });
  };

  const openCategoryDialog = (category?: SkillCategory) => {
    if (category) {
      categoryForm.reset({
        name: category.name,
        description: category.description ?? "",
        icon: category.icon ?? "",
        order: category.order,
      });
    } else {
      categoryForm.reset({ name: "", description: "", icon: "", order: categories.length });
    }
    setCategoryDialog({ open: true, category });
  };

  const saveSkill = useMutation({
    mutationFn: (values: SkillValues) =>
      skillDialog.skill
        ? apiClient.patch(`/skills/${skillDialog.skill.id}`, values)
        : apiClient.post("/skills", values),
    onSuccess: () => {
      toast.success(skillDialog.skill ? "Skill updated" : "Skill added");
      setSkillDialog({ open: false });
      invalidate();
    },
    onError: (error) =>
      toast.error("Could not save skill", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const saveCategory = useMutation({
    mutationFn: (values: CategoryValues) =>
      categoryDialog.category
        ? apiClient.patch(`/skills/categories/${categoryDialog.category.id}`, values)
        : apiClient.post("/skills/categories", values),
    onSuccess: () => {
      toast.success(categoryDialog.category ? "Category updated" : "Category created");
      setCategoryDialog({ open: false });
      invalidate();
    },
    onError: (error) =>
      toast.error("Could not save category", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const toggleVisibility = useMutation({
    mutationFn: ({ id, isVisible }: { id: string; isVisible: boolean }) =>
      apiClient.patch(`/skills/${id}`, { isVisible }),
    onSuccess: () => invalidate(),
    onError: (error) =>
      toast.error("Could not update visibility", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const remove = useMutation({
    mutationFn: (target: { type: "skill" | "category"; id: string }) =>
      target.type === "skill"
        ? apiClient.delete(`/skills/${target.id}`)
        : apiClient.delete(`/skills/categories/${target.id}`),
    onSuccess: () => {
      toast.success("Deleted");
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
        title="Skills"
        description="Group technologies into categories and control how they appear on the skills page."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => openCategoryDialog()}>
              <Plus className="size-3.5" />
              New category
            </Button>
            <Button size="sm" onClick={() => openSkillDialog()} disabled={!activeCategory}>
              <Plus className="size-3.5" />
              New skill
            </Button>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Categories</CardTitle>
            <Badge variant="secondary">{categories.length}</Badge>
          </CardHeader>
          <CardContent className="space-y-1 pt-0">
            {categoriesQuery.isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-10 w-full" />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">No categories yet.</p>
            ) : (
              categories.map((category) => {
                const count = skills.filter((skill) => skill.categoryId === category.id).length;
                const active = activeCategory?.id === category.id;
                return (
                  <div
                    key={category.id}
                    className={cn(
                      "group flex items-center gap-1 rounded-lg transition-colors",
                      active ? "bg-primary/10" : "hover:bg-muted",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(category.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left"
                    >
                      <TechIcon
                        name={category.icon}
                        className={cn("size-4", active ? "text-primary" : "text-muted-foreground")}
                      />
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate text-[0.8125rem]",
                          active ? "font-medium text-primary" : "text-foreground",
                        )}
                      >
                        {category.name}
                      </span>
                      <span className="font-mono text-[0.5625rem] text-muted-foreground">
                        {count}
                      </span>
                    </button>
                    <div className="flex items-center pr-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => openCategoryDialog(category)}
                        className="rounded p-1 text-muted-foreground hover:text-foreground"
                        aria-label="Edit category"
                      >
                        <Pencil className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({
                            type: "category",
                            id: category.id,
                            name: category.name,
                          })
                        }
                        className="rounded p-1 text-muted-foreground hover:text-destructive"
                        aria-label="Delete category"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>{activeCategory?.name ?? "Skills"}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                {activeCategory?.description ?? "Select a category to manage its skills."}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => openSkillDialog()} disabled={!activeCategory}>
              <Plus className="size-3.5" /> Add
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            {skillsQuery.isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : categorySkills.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-14 text-center">
                <Wrench className="size-5 text-muted-foreground" />
                <p className="mt-3 text-sm text-muted-foreground">
                  No skills in this category yet.
                </p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => openSkillDialog()}>
                  <Plus className="size-3.5" /> Add the first skill
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {categorySkills.map((skill) => (
                  <li key={skill.id} className="flex items-center gap-3 py-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <TechIcon name={skill.icon} className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[0.8125rem] font-medium text-foreground">
                          {skill.name}
                        </p>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[0.5625rem] uppercase tracking-[0.1em] text-muted-foreground">
                          {levels.find((level) => level.value === skill.level)?.label ?? skill.level}
                        </span>
                        {!skill.isVisible && (
                          <span className="inline-flex items-center gap-1 text-[0.5625rem] uppercase tracking-[0.1em] text-amber-600 dark:text-amber-400">
                            <EyeOff className="size-2.5" /> Hidden
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1 w-full max-w-40 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${skill.percentage}%` }}
                          />
                        </div>
                        <span className="font-mono text-[0.5625rem] text-muted-foreground">
                          {skill.percentage}%{skill.years ? ` · ${skill.years}y` : ""}
                        </span>
                      </div>
                    </div>
                    <Switch
                      checked={skill.isVisible}
                      onCheckedChange={(checked) =>
                        toggleVisibility.mutate({ id: skill.id, isVisible: checked })
                      }
                      aria-label={`Toggle ${skill.name} visibility`}
                    />
                    <div className="flex items-center">
                      <Button
                        variant="ghost"
                        size="iconSm"
                        onClick={() => openSkillDialog(skill)}
                        aria-label="Edit skill"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="iconSm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() =>
                          setPendingDelete({ type: "skill", id: skill.id, name: skill.name })
                        }
                        aria-label="Delete skill"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <FormDialog
        open={skillDialog.open}
        onOpenChange={(open) => setSkillDialog({ open })}
        title={skillDialog.skill ? "Edit skill" : "Add skill"}
        description="Visibility controls whether the skill appears on the public site."
        onSubmit={skillForm.handleSubmit((values) => saveSkill.mutate(values))}
        submitLabel={skillDialog.skill ? "Save changes" : "Add skill"}
        submitting={saveSkill.isPending}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Name" htmlFor="skill-name" required error={skillForm.formState.errors.name?.message}>
            <Input id="skill-name" placeholder="TypeScript" {...skillForm.register("name")} />
          </FormField>
          <FormField label="Category" htmlFor="skill-category" error={skillForm.formState.errors.categoryId?.message}>
            <Select id="skill-category" {...skillForm.register("categoryId")}>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Level" htmlFor="skill-level">
            <Select id="skill-level" {...skillForm.register("level")}>
              {levels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Years" htmlFor="skill-years">
            <Input id="skill-years" type="number" min={0} max={60} {...skillForm.register("years")} />
          </FormField>
        </div>

        <FormField
          label="Proficiency"
          htmlFor="skill-percentage"
          hint={`${skillForm.watch("percentage") ?? 0}%`}
        >
          <input
            id="skill-percentage"
            type="range"
            min={0}
            max={100}
            step={5}
            className="w-full accent-[var(--primary)]"
            {...skillForm.register("percentage")}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Icon key" htmlFor="skill-icon" hint="e.g. typescript">
            <Input id="skill-icon" placeholder="react" {...skillForm.register("icon")} />
          </FormField>
          <FormField label="Sort order" htmlFor="skill-order">
            <Input id="skill-order" type="number" min={0} {...skillForm.register("order")} />
          </FormField>
        </div>

        <FormField label="Description" htmlFor="skill-description">
          <Textarea
            id="skill-description"
            rows={2}
            placeholder="How you use it in practice."
            {...skillForm.register("description")}
          />
        </FormField>

        <Controller
          control={skillForm.control}
          name="isVisible"
          render={({ field }) => (
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <div className="flex items-center gap-2 text-[0.8125rem] text-foreground">
                {field.value ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                Visible on the public site
              </div>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </div>
          )}
        />
      </FormDialog>

      <FormDialog
        open={categoryDialog.open}
        onOpenChange={(open) => setCategoryDialog({ open })}
        title={categoryDialog.category ? "Edit category" : "New category"}
        onSubmit={categoryForm.handleSubmit((values) => saveCategory.mutate(values))}
        submitLabel={categoryDialog.category ? "Save changes" : "Create category"}
        submitting={saveCategory.isPending}
      >
        <FormField
          label="Name"
          htmlFor="category-name"
          required
          error={categoryForm.formState.errors.name?.message}
        >
          <Input id="category-name" placeholder="Frontend" {...categoryForm.register("name")} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Icon key" htmlFor="category-icon" hint="e.g. layers">
            <Input id="category-icon" placeholder="layers" {...categoryForm.register("icon")} />
          </FormField>
          <FormField label="Sort order" htmlFor="category-order">
            <Input id="category-order" type="number" min={0} {...categoryForm.register("order")} />
          </FormField>
        </div>
        <FormField label="Description" htmlFor="category-description">
          <Textarea
            id="category-description"
            rows={3}
            placeholder="A sentence on what this group covers."
            {...categoryForm.register("description")}
          />
        </FormField>
      </FormDialog>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`Delete ${pendingDelete?.type === "category" ? "category" : "skill"} “${pendingDelete?.name ?? ""}”?`}
        description={
          pendingDelete?.type === "category"
            ? "Deleting a category also removes its skills. This cannot be undone."
            : "This removes the skill from the public site. This cannot be undone."
        }
        confirmLabel="Delete"
        onConfirm={async () => {
          if (pendingDelete) await remove.mutateAsync(pendingDelete);
        }}
      />
    </div>
  );
}
