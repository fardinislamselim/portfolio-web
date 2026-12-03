"use client";

import * as React from "react";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  KeyRound,
  Loader2,
  Monitor,
  Moon,
  Palette,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Resume, SiteSetting, ThemePreference } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";
import {
  changePasswordSchema,
  settingsFormSchema,
  type ChangePasswordValues,
  type SettingsFormValues,
} from "@/lib/validators";
import { cn, formatDate, mediaUrl } from "@/lib/utils";
import { useAuth } from "@/components/admin/auth-provider";
import { PageHeader } from "@/components/admin/page-header";
import { FormField } from "@/components/admin/form-field";
import { ImageUpload } from "@/components/admin/image-upload";
import { TagInput } from "@/components/admin/tag-input";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type SettingsTab = "general" | "appearance" | "seo" | "resume" | "security";

const GENERAL_FIELDS: (keyof SettingsFormValues)[] = [
  "siteName",
  "footerText",
  "logoUrl",
  "faviconUrl",
  "contactEmail",
  "contactPhone",
  "location",
  "githubUrl",
  "linkedinUrl",
  "twitterUrl",
  "availability",
  "maintenanceMode",
];

const APPEARANCE_FIELDS: (keyof SettingsFormValues)[] = [
  "theme",
  "primaryColor",
  "accentColor",
];

const SEO_FIELDS: (keyof SettingsFormValues)[] = [
  "seoTitle",
  "seoDescription",
  "keywords",
  "ogImageUrl",
  "googleAnalyticsId",
];

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: "DARK",
    label: "Dark",
    description: "High-contrast dark canvas by default",
    icon: Moon,
  },
  {
    value: "LIGHT",
    label: "Light",
    description: "Clean editorial light surface by default",
    icon: Sun,
  },
  {
    value: "SYSTEM",
    label: "System",
    description: "Follow each visitor's OS preference",
    icon: Monitor,
  },
];

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function hasTabError(errors: FieldErrors<SettingsFormValues>, fields: (keyof SettingsFormValues)[]) {
  return fields.some((field) => Boolean(errors[field]));
}

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState<SettingsTab>("general");

  const {
    data: settings,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => apiClient.get<SiteSetting>("/settings"),
  });

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      siteName: "",
      seoTitle: "",
      seoDescription: "",
      keywords: [],
      contactEmail: "",
      contactPhone: "",
      location: "",
      footerText: "",
      logoUrl: "",
      faviconUrl: "",
      ogImageUrl: "",
      theme: "DARK",
      primaryColor: "#5B8CFF",
      accentColor: "#9B6BFF",
      availability: true,
      maintenanceMode: false,
      googleAnalyticsId: "",
      githubUrl: "",
      linkedinUrl: "",
      twitterUrl: "",
    },
  });

  React.useEffect(() => {
    if (!settings) return;
    form.reset({
      siteName: settings.siteName ?? "",
      seoTitle: settings.seoTitle ?? "",
      seoDescription: settings.seoDescription ?? "",
      keywords: settings.keywords ?? [],
      contactEmail: settings.contactEmail ?? "",
      contactPhone: settings.contactPhone ?? "",
      location: settings.location ?? "",
      footerText: settings.footerText ?? "",
      logoUrl: settings.logoUrl ?? "",
      faviconUrl: settings.faviconUrl ?? "",
      ogImageUrl: settings.ogImageUrl ?? "",
      theme: settings.theme ?? "DARK",
      primaryColor: settings.primaryColor || "#5B8CFF",
      accentColor: settings.accentColor || "#9B6BFF",
      availability: settings.availability,
      maintenanceMode: settings.maintenanceMode,
      googleAnalyticsId: settings.googleAnalyticsId ?? "",
      githubUrl: settings.githubUrl ?? "",
      linkedinUrl: settings.linkedinUrl ?? "",
      twitterUrl: settings.twitterUrl ?? "",
    });
  }, [settings, form]);

  const saveSettings = useMutation({
    mutationFn: (values: SettingsFormValues) =>
      apiClient.patch<SiteSetting>("/settings", {
        siteName: values.siteName,
        seoTitle: values.seoTitle,
        ...(values.seoDescription ? { seoDescription: values.seoDescription } : {}),
        keywords: values.keywords ?? [],
        contactEmail: values.contactEmail,
        contactPhone: values.contactPhone ?? "",
        location: values.location ?? "",
        footerText: values.footerText ?? "",
        logoUrl: values.logoUrl ?? "",
        faviconUrl: values.faviconUrl ?? "",
        ogImageUrl: values.ogImageUrl ?? "",
        theme: values.theme,
        primaryColor: values.primaryColor,
        accentColor: values.accentColor,
        availability: values.availability,
        maintenanceMode: values.maintenanceMode,
        googleAnalyticsId: values.googleAnalyticsId ?? "",
        githubUrl: values.githubUrl ?? "",
        linkedinUrl: values.linkedinUrl ?? "",
        twitterUrl: values.twitterUrl ?? "",
      }),
    onSuccess: (updated) => {
      toast.success("Site settings saved");
      queryClient.setQueryData(["admin", "settings"], updated);
    },
    onError: (error) => {
      if (error instanceof ApiClientError) {
        for (const fieldError of error.errors) {
          const field = fieldError.path.split(".")[0] as keyof SettingsFormValues;
          if (field) form.setError(field, { message: fieldError.message });
        }
        toast.error("Could not save settings", { description: error.message });
      } else {
        toast.error("Could not save settings");
      }
    },
  });

  const handleValidSubmit = (values: SettingsFormValues) => {
    saveSettings.mutate(values);
  };

  const handleInvalidSubmit = (errors: FieldErrors<SettingsFormValues>) => {
    if (hasTabError(errors, GENERAL_FIELDS)) {
      setActiveTab("general");
    } else if (hasTabError(errors, APPEARANCE_FIELDS)) {
      setActiveTab("appearance");
    } else if (hasTabError(errors, SEO_FIELDS)) {
      setActiveTab("seo");
    }
    toast.error("Check the highlighted fields before saving");
  };

  const errors = form.formState.errors;
  const maintenanceMode = form.watch("maintenanceMode");
  const primaryColor = form.watch("primaryColor");
  const accentColor = form.watch("accentColor");
  const siteName = form.watch("siteName");
  const seoTitle = form.watch("seoTitle");
  const seoDescription = form.watch("seoDescription");
  const isSettingsTab = activeTab === "general" || activeTab === "appearance" || activeTab === "seo";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Site"
        title="Settings"
        description="Configure global branding, theme colours, SEO metadata, resume assets, and account security."
        actions={
          isSettingsTab ? (
            <Button
              size="sm"
              onClick={form.handleSubmit(handleValidSubmit, handleInvalidSubmit)}
              disabled={isLoading || isError || saveSettings.isPending}
            >
              {saveSettings.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              Save settings
            </Button>
          ) : null
        }
      />

      {isError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          Could not load site settings. Confirm the API is running and you are signed in.
        </div>
      ) : isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-96 rounded-lg" />
          <Skeleton className="h-60 w-full rounded-xl" />
          <Skeleton className="h-52 w-full rounded-xl" />
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as SettingsTab)}>
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1 sm:w-auto">
            <TabsTrigger value="general" className="gap-1.5 text-xs sm:text-sm">
              <Globe className="size-3.5" />
              General
              {hasTabError(errors, GENERAL_FIELDS) && (
                <span className="size-1.5 rounded-full bg-destructive" aria-hidden />
              )}
            </TabsTrigger>
            <TabsTrigger value="appearance" className="gap-1.5 text-xs sm:text-sm">
              <Palette className="size-3.5" />
              Appearance
              {hasTabError(errors, APPEARANCE_FIELDS) && (
                <span className="size-1.5 rounded-full bg-destructive" aria-hidden />
              )}
            </TabsTrigger>
            <TabsTrigger value="seo" className="gap-1.5 text-xs sm:text-sm">
              <Search className="size-3.5" />
              SEO & Analytics
              {hasTabError(errors, SEO_FIELDS) && (
                <span className="size-1.5 rounded-full bg-destructive" aria-hidden />
              )}
            </TabsTrigger>
            <TabsTrigger value="resume" className="gap-1.5 text-xs sm:text-sm">
              <FileText className="size-3.5" />
              Resume
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-1.5 text-xs sm:text-sm">
              <ShieldCheck className="size-3.5" />
              Security
            </TabsTrigger>
          </TabsList>

          <form onSubmit={form.handleSubmit(handleValidSubmit, handleInvalidSubmit)}>
            <TabsContent value="general" forceMount className="space-y-6 data-[state=inactive]:hidden">
              <Card>
                <CardHeader>
                  <CardTitle>Site Identity & Branding</CardTitle>
                  <CardDescription>
                    Global name, footer bio, logo mark, and favicon used across your portfolio.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      label="Site name"
                      required
                      error={errors.siteName?.message}
                    >
                      <Input {...form.register("siteName")} placeholder="Md Fardin Islam Selim" />
                    </FormField>
                    <FormField
                      label="Default location"
                      error={errors.location?.message}
                    >
                      <Input {...form.register("location")} placeholder="Dhaka, Bangladesh" />
                    </FormField>
                  </div>

                  <FormField
                    label="Footer tagline"
                    hint="Up to 300 characters"
                    error={errors.footerText?.message}
                  >
                    <Textarea
                      rows={2}
                      {...form.register("footerText")}
                      placeholder="Full-stack developer building fast, accessible web products with Next.js, Node.js and PostgreSQL."
                    />
                  </FormField>

                  <div className="grid gap-6 sm:grid-cols-2 lg:max-w-lg">
                    <Controller
                      control={form.control}
                      name="logoUrl"
                      render={({ field }) => (
                        <ImageUpload
                          label="Logo"
                          aspect="square"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                    <Controller
                      control={form.control}
                      name="faviconUrl"
                      render={({ field }) => (
                        <ImageUpload
                          label="Favicon"
                          aspect="square"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Contact & Social Defaults</CardTitle>
                  <CardDescription>
                    Fallback contact channels and social URLs referenced in site metadata and footer.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="Contact email"
                    required
                    error={errors.contactEmail?.message}
                  >
                    <Input type="email" {...form.register("contactEmail")} placeholder="hello@fardin.dev" />
                  </FormField>
                  <FormField label="Contact phone" error={errors.contactPhone?.message}>
                    <Input {...form.register("contactPhone")} placeholder="+880 1XXX-XXXXXX" />
                  </FormField>
                  <FormField label="GitHub URL" error={errors.githubUrl?.message}>
                    <Input {...form.register("githubUrl")} placeholder="https://github.com/username" />
                  </FormField>
                  <FormField label="LinkedIn URL" error={errors.linkedinUrl?.message}>
                    <Input
                      {...form.register("linkedinUrl")}
                      placeholder="https://linkedin.com/in/username"
                    />
                  </FormField>
                  <FormField
                    label="X / Twitter URL"
                    className="sm:col-span-2"
                    error={errors.twitterUrl?.message}
                  >
                    <Input {...form.register("twitterUrl")} placeholder="https://x.com/username" />
                  </FormField>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Availability & Site Status</CardTitle>
                  <CardDescription>
                    Control hiring availability and whether the public portfolio is in maintenance mode.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 px-4 py-3.5">
                      <div>
                        <p className="text-sm font-medium text-foreground">Open for opportunities</p>
                        <p className="text-xs text-muted-foreground">
                          Indicates global availability across the portfolio.
                        </p>
                      </div>
                      <Controller
                        control={form.control}
                        name="availability"
                        render={({ field }) => (
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        )}
                      />
                    </div>

                    <div
                      className={cn(
                        "flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 transition-colors",
                        maintenanceMode
                          ? "border-amber-500/40 bg-amber-500/5"
                          : "border-border bg-muted/30",
                      )}
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">Maintenance mode</p>
                        <p className="text-xs text-muted-foreground">
                          Flags the public site as undergoing scheduled updates.
                        </p>
                      </div>
                      <Controller
                        control={form.control}
                        name="maintenanceMode"
                        render={({ field }) => (
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        )}
                      />
                    </div>
                  </div>

                  {maintenanceMode && (
                    <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-700 dark:text-amber-300">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                      <span>
                        Maintenance mode is enabled. Remember to save settings to apply and turn it off once
                        updates are complete.
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="appearance" forceMount className="space-y-6 data-[state=inactive]:hidden">
              <Card>
                <CardHeader>
                  <CardTitle>Default Theme</CardTitle>
                  <CardDescription>
                    Choose the default colour mode visitors see before toggling manually.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Controller
                    control={form.control}
                    name="theme"
                    render={({ field }) => (
                      <div className="grid gap-3 sm:grid-cols-3">
                        {THEME_OPTIONS.map((option) => {
                          const Icon = option.icon;
                          const selected = field.value === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => field.onChange(option.value)}
                              className={cn(
                                "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
                                selected
                                  ? "border-primary bg-primary/5 ring-2 ring-primary/15"
                                  : "border-border bg-card hover:border-border/80 hover:bg-muted/40",
                              )}
                            >
                              <div className="flex w-full items-center justify-between">
                                <span
                                  className={cn(
                                    "flex size-8 items-center justify-center rounded-lg",
                                    selected
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted text-muted-foreground",
                                  )}
                                >
                                  <Icon className="size-4" />
                                </span>
                                {selected && <Badge>Active</Badge>}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-foreground">{option.label}</p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {option.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Brand Palette</CardTitle>
                  <CardDescription>
                    Primary and accent hex colours used for highlights, gradients, and metadata theme tint.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      label="Primary colour"
                      required
                      hint="6-digit hex"
                      error={errors.primaryColor?.message}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          aria-label="Primary colour picker"
                          value={/^#[0-9a-fA-F]{6}$/.test(primaryColor) ? primaryColor : "#5B8CFF"}
                          onChange={(event) =>
                            form.setValue("primaryColor", event.target.value.toUpperCase(), {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                          className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-input bg-card p-1"
                        />
                        <Input
                          {...form.register("primaryColor")}
                          placeholder="#5B8CFF"
                          className="font-mono uppercase"
                        />
                      </div>
                    </FormField>

                    <FormField
                      label="Accent colour"
                      required
                      hint="6-digit hex"
                      error={errors.accentColor?.message}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          aria-label="Accent colour picker"
                          value={/^#[0-9a-fA-F]{6}$/.test(accentColor) ? accentColor : "#9B6BFF"}
                          onChange={(event) =>
                            form.setValue("accentColor", event.target.value.toUpperCase(), {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                          className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-input bg-card p-1"
                        />
                        <Input
                          {...form.register("accentColor")}
                          placeholder="#9B6BFF"
                          className="font-mono uppercase"
                        />
                      </div>
                    </FormField>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex size-10 items-center justify-center rounded-xl text-white shadow-sm"
                          style={{
                            background: `linear-gradient(135deg, ${
                              /^#[0-9a-fA-F]{6}$/.test(primaryColor) ? primaryColor : "#5B8CFF"
                            }, ${/^#[0-9a-fA-F]{6}$/.test(accentColor) ? accentColor : "#9B6BFF"})`,
                          }}
                        >
                          <Sparkles className="size-4" />
                        </span>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {siteName || "Portfolio"} Palette Preview
                          </p>
                          <p className="font-mono text-[0.6875rem] text-muted-foreground">
                            {primaryColor} → {accentColor}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          form.setValue("primaryColor", "#5B8CFF", { shouldDirty: true });
                          form.setValue("accentColor", "#9B6BFF", { shouldDirty: true });
                        }}
                      >
                        Reset defaults
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="seo" forceMount className="space-y-6 data-[state=inactive]:hidden">
              <Card>
                <CardHeader>
                  <CardTitle>Search Metadata & Analytics</CardTitle>
                  <CardDescription>
                    Default title template, search engine summary, keywords, and tracking identifier.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      label="SEO title"
                      required
                      hint="5–160 characters"
                      error={errors.seoTitle?.message}
                    >
                      <Input
                        {...form.register("seoTitle")}
                        placeholder="Md Fardin Islam Selim — Full Stack Web Developer"
                      />
                    </FormField>
                    <FormField
                      label="Google Analytics ID"
                      hint="Optional (G-XXXXXXXXXX)"
                      error={errors.googleAnalyticsId?.message}
                    >
                      <Input
                        {...form.register("googleAnalyticsId")}
                        placeholder="G-XXXXXXXXXX"
                        className="font-mono"
                      />
                    </FormField>
                  </div>

                  <FormField
                    label="SEO description"
                    hint={`${seoDescription?.length ?? 0}/320 (min 20 if set)`}
                    error={errors.seoDescription?.message}
                  >
                    <Textarea
                      rows={3}
                      {...form.register("seoDescription")}
                      placeholder="Full stack web developer building fast, accessible products with Next.js, TypeScript, Node.js and PostgreSQL."
                    />
                  </FormField>

                  <FormField
                    label="Keywords"
                    hint="Press Enter or comma to add"
                    error={errors.keywords?.message}
                  >
                    <Controller
                      control={form.control}
                      name="keywords"
                      render={({ field }) => (
                        <TagInput
                          value={field.value ?? []}
                          onChange={field.onChange}
                          placeholder="Next.js, TypeScript, Node.js, PostgreSQL"
                        />
                      )}
                    />
                  </FormField>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Open Graph & Social Preview</CardTitle>
                  <CardDescription>
                    Image shown when your portfolio link is shared on LinkedIn, X, Discord, or Slack.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
                  <Controller
                    control={form.control}
                    name="ogImageUrl"
                    render={({ field }) => (
                      <ImageUpload
                        label="OG cover image (1200×630 recommended)"
                        aspect="video"
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />

                  <div className="space-y-2">
                    <span className="text-[0.8125rem] font-medium text-foreground">
                      Search snippet preview
                    </span>
                    <div className="rounded-xl border border-border bg-muted/20 p-4">
                      <p className="truncate font-mono text-[0.6875rem] text-muted-foreground">
                        {process.env.NEXT_PUBLIC_SITE_URL ?? "https://fardin.dev"}
                      </p>
                      <p className="mt-1 line-clamp-1 text-base font-medium text-primary">
                        {seoTitle || siteName || "Portfolio Title"}
                      </p>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                        {seoDescription ||
                          "Add a concise 20–320 character SEO description to control how search engines summarize your portfolio."}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {isSettingsTab && (
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-5">
                <p className="text-xs text-muted-foreground">
                  {settings?.updatedAt
                    ? `Last saved ${formatDate(settings.updatedAt)}`
                    : "Save changes to update live portfolio settings."}
                </p>
                <Button type="submit" disabled={saveSettings.isPending}>
                  {saveSettings.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  Save settings
                </Button>
              </div>
            )}
          </form>

          <TabsContent value="resume" className="space-y-6">
            <ResumeSettingsSection />
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <SecuritySettingsSection />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function ResumeSettingsSection() {
  const queryClient = useQueryClient();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = React.useState(false);
  const [pendingDelete, setPendingDelete] = React.useState<Resume | null>(null);

  const { data: resumesData, isLoading } = useQuery({
    queryKey: ["admin", "resumes"],
    queryFn: () => apiClient.get<Resume[]>("/resume/all"),
  });

  const resumes = resumesData ?? [];

  const invalidateResumeQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "resumes"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "profile"] });
  };

  const uploadResume = useMutation({
    mutationFn: (file: File) => apiClient.upload<Resume>("/resume", file),
    onSuccess: () => {
      toast.success("Resume uploaded and set as active");
      invalidateResumeQueries();
    },
    onError: (error) =>
      toast.error("Resume upload failed", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const activateResume = useMutation({
    mutationFn: (id: string) => apiClient.patch<Resume>(`/resume/${id}/activate`),
    onSuccess: () => {
      toast.success("Active resume updated");
      invalidateResumeQueries();
    },
    onError: (error) =>
      toast.error("Could not activate resume", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const deleteResume = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/resume/${id}`),
    onSuccess: () => {
      toast.success("Resume deleted");
      setPendingDelete(null);
      invalidateResumeQueries();
    },
    onError: (error) =>
      toast.error("Delete failed", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const handleFile = (file: File) => {
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      toast.error("Resume must be a PDF file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("PDF must be under 10MB");
      return;
    }
    uploadResume.mutate(file);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Upload Resume PDF</CardTitle>
          <CardDescription>
            Uploading a new PDF automatically activates it across your portfolio hero and profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragOver(false);
              const file = event.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            className={cn(
              "flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors",
              dragOver ? "border-primary bg-primary/5" : "border-border bg-muted/30",
            )}
          >
            {uploadResume.isPending ? (
              <Loader2 className="size-6 animate-spin text-primary" />
            ) : (
              <UploadCloud className="size-6 text-muted-foreground" />
            )}
            <p className="mt-3 text-sm font-medium text-foreground">
              {uploadResume.isPending ? "Uploading resume…" : "Drop your PDF resume here"}
            </p>
            <p className="mt-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted-foreground">
              PDF only · max 10MB
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-4"
              disabled={uploadResume.isPending}
              onClick={() => fileInputRef.current?.click()}
            >
              Choose PDF file
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) handleFile(file);
                event.target.value = "";
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Uploaded Versions</CardTitle>
          <CardDescription>
            Switch between stored resumes or remove outdated versions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, index) => (
                <Skeleton key={index} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : resumes.length === 0 ? (
            <EmptyState
              icon={<FileText className="size-5" />}
              title="No resumes uploaded yet"
              description="Upload a PDF above to publish a downloadable resume on your site."
              className="border-0 bg-transparent py-8"
            />
          ) : (
            <div className="divide-y divide-border rounded-xl border border-border">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <FileText className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium text-foreground">
                          {resume.fileName}
                        </p>
                        {resume.isActive && (
                          <Badge variant="success">
                            <CheckCircle2 />
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-[0.6875rem] text-muted-foreground">
                        {formatFileSize(resume.fileSize)} · Uploaded {formatDate(resume.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <Button variant="ghost" size="sm" asChild>
                      <a href={mediaUrl(resume.fileUrl)} target="_blank" rel="noreferrer">
                        <ExternalLink className="size-3.5" />
                        View
                      </a>
                    </Button>
                    {!resume.isActive && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={activateResume.isPending}
                        onClick={() => activateResume.mutate(resume.id)}
                      >
                        Set active
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="iconSm"
                      onClick={() => setPendingDelete(resume)}
                      aria-label={`Delete ${resume.fileName}`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete resume version?"
        description={
          pendingDelete
            ? `This permanently deletes "${pendingDelete.fileName}" from storage.`
            : undefined
        }
        confirmLabel="Delete"
        onConfirm={async () => {
          if (pendingDelete) await deleteResume.mutateAsync(pendingDelete.id);
        }}
      />
    </>
  );
}

function SecuritySettingsSection() {
  const { user, logout } = useAuth();
  const [showCurrent, setShowCurrent] = React.useState(false);
  const [showNew, setShowNew] = React.useState(false);

  const passwordForm = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const changePassword = useMutation({
    mutationFn: (values: ChangePasswordValues) => apiClient.patch("/auth/password", values),
    onSuccess: async () => {
      toast.success("Password updated. Please sign in again.");
      passwordForm.reset();
      await logout();
    },
    onError: (error) => {
      if (error instanceof ApiClientError) {
        for (const fieldError of error.errors) {
          const field = fieldError.path.split(".")[0] as keyof ChangePasswordValues;
          if (field) passwordForm.setError(field, { message: fieldError.message });
        }
        toast.error("Could not update password", { description: error.message });
      } else {
        toast.error("Could not update password");
      }
    },
  });

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Change Admin Password</CardTitle>
        <CardDescription>
          Signed in as <span className="font-medium text-foreground">{user?.email}</span>. Updating
          your password ends the current session so you can sign back in securely.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={passwordForm.handleSubmit((values) => changePassword.mutate(values))}
          className="space-y-4"
        >
          <FormField
            label="Current password"
            required
            error={passwordForm.formState.errors.currentPassword?.message}
          >
            <div className="relative">
              <Input
                type={showCurrent ? "text" : "password"}
                autoComplete="current-password"
                className="pr-9"
                {...passwordForm.register("currentPassword")}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={showCurrent ? "Hide current password" : "Show current password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showCurrent ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>
          </FormField>

          <FormField
            label="New password"
            required
            hint="10+ chars · upper, lower & number"
            error={passwordForm.formState.errors.newPassword?.message}
          >
            <div className="relative">
              <Input
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                className="pr-9"
                {...passwordForm.register("newPassword")}
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? "Hide new password" : "Show new password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showNew ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>
          </FormField>

          <FormField
            label="Confirm new password"
            required
            error={passwordForm.formState.errors.confirmPassword?.message}
          >
            <Input
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              {...passwordForm.register("confirmPassword")}
            />
          </FormField>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={changePassword.isPending}>
              {changePassword.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              Update password
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
