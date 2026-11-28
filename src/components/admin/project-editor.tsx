"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ExternalLink, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Category, Project } from "@/types";
import { projectFormSchema, type ProjectFormValues } from "@/lib/validators";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { mediaUrl } from "@/lib/utils";
import { PageHeader } from "@/components/admin/page-header";
import { FormField } from "@/components/admin/form-field";
import { ImageUpload } from "@/components/admin/image-upload";
import { TagInput } from "@/components/admin/tag-input";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import Image from "next/image";

interface ProjectEditorProps {
  project?: Project;
  categories: Category[];
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function ProjectEditor({ project, categories }: ProjectEditorProps) {
  const router = useRouter();
  const isEditing = Boolean(project);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: project?.title ?? "",
      slug: project?.slug ?? "",
      summary: project?.summary ?? "",
      description: project?.description ?? "",
      content: project?.content ?? "",
      thumbnail: project?.thumbnail ?? "",
      images: project?.images ?? [],
      technologies: project?.technologies ?? [],
      features: project?.features ?? [],
      categoryId: project?.categoryId ?? "",
      liveUrl: project?.liveUrl ?? "",
      repoUrl: project?.repoUrl ?? "",
      role: project?.role ?? "",
      client: project?.client ?? "",
      year: project?.year ?? new Date().getFullYear(),
      featured: project?.featured ?? false,
      status: project?.status ?? "DRAFT",
      order: project?.order ?? 0,
    },
  });

  const title = watch("title");
  const slug = watch("slug");
  const thumbnail = watch("thumbnail");
  const images = watch("images") ?? [];
  const status = watch("status");
  const [slugTouched, setSlugTouched] = React.useState(isEditing);

  React.useEffect(() => {
    if (!slugTouched && title) setValue("slug", slugify(title));
  }, [title, slugTouched, setValue]);

  const onSubmit = async (values: ProjectFormValues) => {
    const payload = {
      ...values,
      slug: values.slug || undefined,
      categoryId: values.categoryId || undefined,
      liveUrl: values.liveUrl || undefined,
      repoUrl: values.repoUrl || undefined,
      images: values.images ?? [],
      technologies: values.technologies ?? [],
      features: values.features ?? [],
      content: values.content || undefined,
    };

    try {
      if (project) {
        await apiClient.patch(`/projects/${project.id}`, payload);
        toast.success("Project updated");
      } else {
        await apiClient.post("/projects", payload);
        toast.success("Project created");
      }
      router.push("/admin/projects");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiClientError) {
        for (const fieldError of error.errors) {
          const field = fieldError.path.split(".")[0] as keyof ProjectFormValues;
          if (field) setError(field, { message: fieldError.message });
        }
        toast.error("Could not save project", { description: error.message });
      } else {
        toast.error("Could not save project");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-2">
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to projects
        </Link>
      </div>

      <PageHeader
        eyebrow={isEditing ? "Edit project" : "New project"}
        title={isEditing ? project!.title : "Create a case study"}
        description="Write the story around the build — the problem, the decisions and the result."
        actions={
          <>
            {project?.status === "PUBLISHED" && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/projects/${project.slug}`} target="_blank">
                  <ExternalLink className="size-3.5" />
                  View live
                </Link>
              </Button>
            )}
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              {status === "PUBLISHED" ? "Save & publish" : "Save project"}
            </Button>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Basics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField label="Title" htmlFor="title" required error={errors.title?.message}>
                <Input id="title" placeholder="Orbit Analytics" {...register("title")} />
              </FormField>

              <FormField
                label="Slug"
                htmlFor="slug"
                hint="Leave blank to generate from the title"
                error={errors.slug?.message}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">/projects/</span>
                  <Input
                    id="slug"
                    placeholder="orbit-analytics"
                    {...register("slug", { onChange: () => setSlugTouched(true) })}
                  />
                </div>
              </FormField>

              <FormField
                label="Summary"
                htmlFor="summary"
                required
                hint={`${watch("summary")?.length ?? 0}/500`}
                error={errors.summary?.message}
              >
                <Textarea
                  id="summary"
                  rows={3}
                  placeholder="One or two sentences that explain the product and the outcome."
                  {...register("summary")}
                />
              </FormField>

              <FormField
                label="Overview"
                htmlFor="description"
                required
                hint="Plain text · blank line between paragraphs"
                error={errors.description?.message}
              >
                <Textarea
                  id="description"
                  rows={6}
                  placeholder="The context, the constraints and the work you did."
                  {...register("description")}
                />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Case study content</CardTitle>
              <p className="text-xs text-muted-foreground">
                Optional rich text — rendered below the overview on the project page.
              </p>
            </CardHeader>
            <CardContent>
              <Controller
                control={control}
                name="content"
                render={({ field }) => (
                  <RichTextEditor
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    placeholder="Dive into architecture, trade-offs and results…"
                  />
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Media</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Controller
                control={control}
                name="thumbnail"
                render={({ field }) => (
                  <div>
                    <ImageUpload
                      label="Thumbnail"
                      value={field.value}
                      onChange={field.onChange}
                      aspect="video"
                    />
                    {errors.thumbnail && (
                      <p className="mt-1 text-[0.6875rem] text-destructive">
                        {errors.thumbnail.message}
                      </p>
                    )}
                  </div>
                )}
              />

              <div>
                <Label>Gallery</Label>
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="group relative aspect-video overflow-hidden rounded-lg border border-border"
                    >
                      <Image
                        src={mediaUrl(image)}
                        alt=""
                        fill
                        sizes="200px"
                        className="object-cover"
                        unoptimized={image.endsWith(".svg")}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setValue(
                            "images",
                            images.filter((_, itemIndex) => itemIndex !== index),
                          )
                        }
                        aria-label="Remove image"
                        className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-md bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  ))}
                  <Controller
                    control={control}
                    name="images"
                    render={({ field }) => (
                      <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-border bg-muted/30">
                        <label className="flex cursor-pointer flex-col items-center gap-1 text-[0.6875rem] text-muted-foreground hover:text-foreground">
                          <Plus className="size-4" />
                          Add image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (event) => {
                              const file = event.target.files?.[0];
                              event.target.value = "";
                              if (!file) return;
                              try {
                                const result = await apiClient.upload<{ url: string }>(
                                  "/uploads/image",
                                  file,
                                );
                                field.onChange([...(field.value ?? []), result.url]);
                                toast.success("Image added to gallery");
                              } catch {
                                toast.error("Upload failed");
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Publishing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField label="Status" htmlFor="status" required error={errors.status?.message}>
                <Select id="status" {...register("status")}>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </Select>
              </FormField>

              <Controller
                control={control}
                name="featured"
                render={({ field }) => (
                  <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
                    <div>
                      <p className="text-[0.8125rem] font-medium text-foreground">Featured</p>
                      <p className="text-[0.6875rem] text-muted-foreground">
                        Show on the home page
                      </p>
                    </div>
                    <Switch checked={Boolean(field.value)} onCheckedChange={field.onChange} />
                  </div>
                )}
              />

              <FormField label="Sort order" htmlFor="order" error={errors.order?.message}>
                <Input id="order" type="number" min={0} {...register("order")} />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField label="Category" htmlFor="categoryId" error={errors.categoryId?.message}>
                <Select id="categoryId" {...register("categoryId")}>
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Role" htmlFor="role" error={errors.role?.message}>
                  <Input id="role" placeholder="Lead developer" {...register("role")} />
                </FormField>
                <FormField label="Year" htmlFor="year" error={errors.year?.message}>
                  <Input id="year" type="number" {...register("year")} />
                </FormField>
              </div>

              <FormField label="Client" htmlFor="client" error={errors.client?.message}>
                <Input id="client" placeholder="Internal product" {...register("client")} />
              </FormField>

              <FormField label="Live URL" htmlFor="liveUrl" error={errors.liveUrl?.message}>
                <Input id="liveUrl" placeholder="https://…" {...register("liveUrl")} />
              </FormField>
              <FormField label="Repository URL" htmlFor="repoUrl" error={errors.repoUrl?.message}>
                <Input id="repoUrl" placeholder="https://github.com/…" {...register("repoUrl")} />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stack & features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField label="Technologies" error={errors.technologies?.message}>
                <Controller
                  control={control}
                  name="technologies"
                  render={({ field }) => (
                    <TagInput
                      value={field.value ?? []}
                      onChange={field.onChange}
                      placeholder="Next.js, PostgreSQL…"
                    />
                  )}
                />
              </FormField>
              <FormField label="Highlights" error={errors.features?.message}>
                <Controller
                  control={control}
                  name="features"
                  render={({ field }) => (
                    <TagInput
                      value={field.value ?? []}
                      onChange={field.onChange}
                      placeholder="Multi-tenant workspaces…"
                    />
                  )}
                />
              </FormField>
            </CardContent>
          </Card>

          <p className="px-1 font-mono text-[0.5625rem] uppercase leading-relaxed tracking-[0.12em] text-muted-foreground/70">
            Slug: /projects/{slug || "…"}
          </p>
        </div>
      </div>
    </form>
  );
}
