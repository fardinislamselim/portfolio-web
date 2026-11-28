"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ExternalLink, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import type { Blog, Category } from "@/types";
import { blogFormSchema, type BlogFormValues } from "@/lib/validators";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { PageHeader } from "@/components/admin/page-header";
import { FormField } from "@/components/admin/form-field";
import { ImageUpload } from "@/components/admin/image-upload";
import { TagInput } from "@/components/admin/tag-input";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface BlogEditorProps {
  post?: Blog;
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

function estimateReadingTime(html: string) {
  const words = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function BlogEditor({ post, categories }: BlogEditorProps) {
  const router = useRouter();
  const isEditing = Boolean(post);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema),
    defaultValues: {
      title: post?.title ?? "",
      slug: post?.slug ?? "",
      excerpt: post?.excerpt ?? "",
      content: post?.content ?? "",
      coverImage: post?.coverImage ?? "",
      categoryId: post?.categoryId ?? "",
      status: post?.status ?? "DRAFT",
      featured: post?.featured ?? false,
      readingTime: post?.readingTime ?? 5,
      seoTitle: post?.seoTitle ?? "",
      seoDescription: post?.seoDescription ?? "",
      tags: post?.tags.map((tag) => tag.name) ?? [],
    },
  });

  const [slugTouched, setSlugTouched] = React.useState(isEditing);
  const title = watch("title");
  const slug = watch("slug");
  const content = watch("content");
  const excerpt = watch("excerpt");
  const status = watch("status");
  const suggestedTime = estimateReadingTime(content ?? "");

  React.useEffect(() => {
    if (!slugTouched && title) setValue("slug", slugify(title));
  }, [title, slugTouched, setValue]);

  const onSubmit = async (values: BlogFormValues) => {
    const payload = {
      ...values,
      slug: values.slug || undefined,
      categoryId: values.categoryId || undefined,
      coverImage: values.coverImage || undefined,
      readingTime: values.readingTime ?? suggestedTime,
      seoTitle: values.seoTitle || undefined,
      seoDescription: values.seoDescription || undefined,
      tags: values.tags ?? [],
    };

    try {
      if (post) {
        await apiClient.patch(`/blogs/${post.id}`, payload);
        toast.success("Article updated");
      } else {
        await apiClient.post("/blogs", payload);
        toast.success("Article created");
      }
      router.push("/admin/blog");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiClientError) {
        for (const fieldError of error.errors) {
          const field = fieldError.path.split(".")[0] as keyof BlogFormValues;
          if (field) setError(field, { message: fieldError.message });
        }
        toast.error("Could not save article", { description: error.message });
      } else {
        toast.error("Could not save article");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-2">
        <Link
          href="/admin/blog"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to writing
        </Link>
      </div>

      <PageHeader
        eyebrow={isEditing ? "Edit article" : "New article"}
        title={isEditing ? post!.title : "Write something useful"}
        description="Draft in rich text, add a cover and publish when it's ready."
        actions={
          <>
            {post?.status === "PUBLISHED" && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/blog/${post.slug}`} target="_blank">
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
              {status === "PUBLISHED" ? "Save & publish" : "Save article"}
            </Button>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Article</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField label="Title" htmlFor="title" required error={errors.title?.message}>
                <Input
                  id="title"
                  placeholder="Designing APIs that age well"
                  {...register("title")}
                />
              </FormField>

              <FormField
                label="Slug"
                htmlFor="slug"
                hint="Leave blank to generate from the title"
                error={errors.slug?.message}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">/blog/</span>
                  <Input
                    id="slug"
                    placeholder="designing-apis-that-age-well"
                    {...register("slug", { onChange: () => setSlugTouched(true) })}
                  />
                </div>
              </FormField>

              <FormField
                label="Excerpt"
                htmlFor="excerpt"
                required
                hint={`${excerpt?.length ?? 0}/500`}
                error={errors.excerpt?.message}
              >
                <Textarea
                  id="excerpt"
                  rows={3}
                  placeholder="The one paragraph that convinces someone to read on."
                  {...register("excerpt")}
                />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between gap-3">
              <CardTitle>Content</CardTitle>
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted-foreground">
                ~{suggestedTime} min read
              </span>
            </CardHeader>
            <CardContent>
              <Controller
                control={control}
                name="content"
                render={({ field }) => (
                  <RichTextEditor
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Start with the problem your reader has…"
                  />
                )}
              />
              {errors.content && (
                <p className="mt-2 text-[0.6875rem] text-destructive">{errors.content.message}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SEO & sharing</CardTitle>
              <p className="text-xs text-muted-foreground">
                Optional overrides. The title and excerpt are used when left blank.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                label="SEO title"
                htmlFor="seoTitle"
                hint={`${watch("seoTitle")?.length ?? 0}/60 recommended`}
                error={errors.seoTitle?.message}
              >
                <Input id="seoTitle" placeholder="Designing APIs that age well" {...register("seoTitle")} />
              </FormField>
              <FormField
                label="SEO description"
                htmlFor="seoDescription"
                hint={`${watch("seoDescription")?.length ?? 0}/160 recommended`}
                error={errors.seoDescription?.message}
              >
                <Textarea
                  id="seoDescription"
                  rows={3}
                  placeholder="A short summary for search results and social cards."
                  {...register("seoDescription")}
                />
              </FormField>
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
                        Pin to the top of the blog
                      </p>
                    </div>
                    <Switch checked={Boolean(field.value)} onCheckedChange={field.onChange} />
                  </div>
                )}
              />

              <FormField
                label="Reading time"
                htmlFor="readingTime"
                hint="Minutes"
                error={errors.readingTime?.message}
              >
                <Input
                  id="readingTime"
                  type="number"
                  min={1}
                  max={120}
                  {...register("readingTime")}
                />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cover image</CardTitle>
            </CardHeader>
            <CardContent>
              <Controller
                control={control}
                name="coverImage"
                render={({ field }) => (
                  <ImageUpload
                    label=""
                    value={field.value}
                    onChange={field.onChange}
                    aspect="video"
                  />
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Organise</CardTitle>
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

              <FormField label="Tags" error={errors.tags?.message}>
                <Controller
                  control={control}
                  name="tags"
                  render={({ field }) => (
                    <TagInput
                      value={field.value ?? []}
                      onChange={field.onChange}
                      placeholder="api, typescript…"
                    />
                  )}
                />
              </FormField>
            </CardContent>
          </Card>

          <p className="px-1 font-mono text-[0.5625rem] uppercase leading-relaxed tracking-[0.12em] text-muted-foreground/70">
            Slug: /blog/{slug || "…"}
          </p>
        </div>
      </div>
    </form>
  );
}
