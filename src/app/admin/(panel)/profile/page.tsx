"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ExternalLink, Eye, EyeOff, Link2, Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Profile, SocialLink } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { profileFormSchema, type ProfileFormValues } from "@/lib/validators";
import { PageHeader } from "@/components/admin/page-header";
import { FormDialog } from "@/components/admin/form-dialog";
import { FormField } from "@/components/admin/form-field";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ImageUpload } from "@/components/admin/image-upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const socialSchema = z.object({
  platform: z.string().trim().min(2, "Platform is required").max(40),
  label: z.string().trim().min(2, "Label is required").max(60),
  url: z.string().trim().url("Enter a valid URL").max(2048),
  icon: z.string().trim().max(60).optional(),
  order: z.coerce.number().int().min(0).max(999).optional(),
  isVisible: z.boolean(),
});

type SocialValues = z.infer<typeof socialSchema>;

export default function AdminProfilePage() {
  const queryClient = useQueryClient();
  const [socialDialog, setSocialDialog] = React.useState<{ open: boolean; link?: SocialLink }>({
    open: false,
  });
  const [pendingDelete, setPendingDelete] = React.useState<SocialLink | null>(null);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["admin", "profile"],
    queryFn: () => apiClient.get<Profile>("/profile"),
  });

  const { data: socialLinksData, isLoading: linksLoading } = useQuery({
    queryKey: ["admin", "social-links"],
    queryFn: () => apiClient.get<SocialLink[]>("/profile/social-links?includeHidden=true"),
  });

  const socialLinks = socialLinksData ?? [];

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: "",
      title: "",
      tagline: "",
      shortBio: "",
      bio: "",
      careerObjective: "",
      journey: "",
      philosophy: "",
      location: "",
      email: "",
      phone: "",
      timezone: "Asia/Dhaka",
      avatarUrl: "",
      heroImageUrl: "",
      resumeUrl: "",
      availability: true,
      availabilityNote: "",
      yearsExperience: 0,
      projectsCompleted: 0,
      clientsServed: 0,
      articlesPublished: 0,
    },
  });

  React.useEffect(() => {
    if (!profile) return;
    profileForm.reset({
      fullName: profile.fullName,
      title: profile.title,
      tagline: profile.tagline,
      shortBio: profile.shortBio,
      bio: profile.bio,
      careerObjective: profile.careerObjective ?? "",
      journey: profile.journey ?? "",
      philosophy: profile.philosophy ?? "",
      location: profile.location,
      email: profile.email,
      phone: profile.phone ?? "",
      timezone: profile.timezone,
      avatarUrl: profile.avatarUrl ?? "",
      heroImageUrl: profile.heroImageUrl ?? "",
      resumeUrl: profile.resumeUrl ?? "",
      availability: profile.availability,
      availabilityNote: profile.availabilityNote,
      yearsExperience: profile.yearsExperience,
      projectsCompleted: profile.projectsCompleted,
      clientsServed: profile.clientsServed,
      articlesPublished: profile.articlesPublished,
    });
  }, [profile, profileForm]);

  const saveProfile = useMutation({
    mutationFn: (values: ProfileFormValues) =>
      apiClient.patch<Profile>("/profile", {
        ...values,
        careerObjective: values.careerObjective || undefined,
        journey: values.journey || undefined,
        philosophy: values.philosophy || undefined,
        phone: values.phone || undefined,
        avatarUrl: values.avatarUrl || "",
        heroImageUrl: values.heroImageUrl || "",
        resumeUrl: values.resumeUrl || "",
      }),
    onSuccess: () => {
      toast.success("Profile updated");
      void queryClient.invalidateQueries({ queryKey: ["admin", "profile"] });
    },
    onError: (error) =>
      toast.error("Could not update profile", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const socialForm = useForm<SocialValues>({
    resolver: zodResolver(socialSchema),
    defaultValues: {
      platform: "",
      label: "",
      url: "",
      icon: "",
      order: 0,
      isVisible: true,
    },
  });

  const openSocialDialog = (link?: SocialLink) => {
    if (link) {
      socialForm.reset({
        platform: link.platform,
        label: link.label,
        url: link.url,
        icon: link.icon ?? "",
        order: link.order,
        isVisible: link.isVisible,
      });
    } else {
      socialForm.reset({
        platform: "",
        label: "",
        url: "",
        icon: "",
        order: socialLinks.length,
        isVisible: true,
      });
    }
    setSocialDialog({ open: true, link });
  };

  const invalidateSocial = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "social-links"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "profile"] });
  };

  const saveSocial = useMutation({
    mutationFn: (values: SocialValues) => {
      const payload = {
        ...values,
        icon: values.icon || undefined,
      };
      return socialDialog.link
        ? apiClient.patch(`/profile/social-links/${socialDialog.link.id}`, payload)
        : apiClient.post("/profile/social-links", payload);
    },
    onSuccess: () => {
      toast.success(socialDialog.link ? "Social link updated" : "Social link added");
      setSocialDialog({ open: false });
      invalidateSocial();
    },
    onError: (error) =>
      toast.error("Could not save social link", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const toggleSocialVisibility = useMutation({
    mutationFn: ({ id, isVisible }: { id: string; isVisible: boolean }) =>
      apiClient.patch(`/profile/social-links/${id}`, { isVisible }),
    onSuccess: () => invalidateSocial(),
    onError: (error) =>
      toast.error("Could not update visibility", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  const removeSocial = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/profile/social-links/${id}`),
    onSuccess: () => {
      toast.success("Social link removed");
      setPendingDelete(null);
      invalidateSocial();
    },
    onError: (error) =>
      toast.error("Delete failed", {
        description: error instanceof ApiClientError ? error.message : undefined,
      }),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Site"
        title="Profile"
        description="Manage your public identity, biography, availability, metrics, and social links."
        actions={
          <Button
            size="sm"
            onClick={profileForm.handleSubmit((values) => saveProfile.mutate(values))}
            disabled={profileLoading || saveProfile.isPending}
          >
            {saveProfile.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            Save profile
          </Button>
        }
      />

      {profileLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-56 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : (
        <form
          onSubmit={profileForm.handleSubmit((values) => saveProfile.mutate(values))}
          className="space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Identity & Availability</CardTitle>
              <CardDescription>
                Core details displayed in the hero, navigation, and availability badge.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-[200px_1fr]">
              <div className="space-y-4">
                <Controller
                  control={profileForm.control}
                  name="avatarUrl"
                  render={({ field }) => (
                    <ImageUpload
                      label="Avatar"
                      aspect="square"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                <Controller
                  control={profileForm.control}
                  name="heroImageUrl"
                  render={({ field }) => (
                    <ImageUpload
                      label="Hero portrait"
                      aspect="portrait"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>

              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="Full name"
                    required
                    error={profileForm.formState.errors.fullName?.message}
                  >
                    <Input {...profileForm.register("fullName")} placeholder="Md Fardin Islam Selim" />
                  </FormField>
                  <FormField
                    label="Role / Title"
                    required
                    error={profileForm.formState.errors.title?.message}
                  >
                    <Input {...profileForm.register("title")} placeholder="Full Stack Web Developer" />
                  </FormField>
                </div>

                <FormField
                  label="Tagline"
                  required
                  error={profileForm.formState.errors.tagline?.message}
                >
                  <Input
                    {...profileForm.register("tagline")}
                    placeholder="I build fast, accessible products end to end."
                  />
                </FormField>

                <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr]">
                  <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2.5">
                    <div>
                      <p className="text-xs font-medium text-foreground">Available for work</p>
                      <p className="text-[0.6875rem] text-muted-foreground">
                        Shown on hero & services.
                      </p>
                    </div>
                    <Controller
                      control={profileForm.control}
                      name="availability"
                      render={({ field }) => (
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      )}
                    />
                  </div>
                  <FormField
                    label="Availability note"
                    error={profileForm.formState.errors.availabilityNote?.message}
                  >
                    <Input
                      {...profileForm.register("availabilityNote")}
                      placeholder="Available for select projects"
                    />
                  </FormField>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact & Location</CardTitle>
              <CardDescription>
                Used on the contact page, footer, and local time indicator.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField label="Email" required error={profileForm.formState.errors.email?.message}>
                <Input type="email" {...profileForm.register("email")} placeholder="hello@fardin.dev" />
              </FormField>
              <FormField label="Phone" error={profileForm.formState.errors.phone?.message}>
                <Input {...profileForm.register("phone")} placeholder="+880 1XXX-XXXXXX" />
              </FormField>
              <FormField
                label="Location"
                required
                error={profileForm.formState.errors.location?.message}
              >
                <Input {...profileForm.register("location")} placeholder="Dhaka, Bangladesh" />
              </FormField>
              <FormField
                label="Timezone"
                hint="IANA timezone"
                error={profileForm.formState.errors.timezone?.message}
              >
                <Input {...profileForm.register("timezone")} placeholder="Asia/Dhaka" />
              </FormField>
              <FormField
                label="Resume URL"
                hint="Link or uploaded path"
                className="sm:col-span-2"
                error={profileForm.formState.errors.resumeUrl?.message}
              >
                <Input
                  {...profileForm.register("resumeUrl")}
                  placeholder="/uploads/resumes/resume.pdf or https://…"
                />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Biography & Narrative</CardTitle>
              <CardDescription>
                Summaries and long-form sections displayed on the home and about pages.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                label="Short bio"
                required
                hint="10–600 characters"
                error={profileForm.formState.errors.shortBio?.message}
              >
                <Textarea rows={2} {...profileForm.register("shortBio")} />
              </FormField>

              <FormField
                label="Full bio"
                required
                hint="At least 20 characters"
                error={profileForm.formState.errors.bio?.message}
              >
                <Textarea rows={5} {...profileForm.register("bio")} />
              </FormField>

              <div className="grid gap-4 md:grid-cols-3">
                <FormField
                  label="Career objective"
                  error={profileForm.formState.errors.careerObjective?.message}
                >
                  <Textarea rows={4} {...profileForm.register("careerObjective")} />
                </FormField>
                <FormField label="Journey" error={profileForm.formState.errors.journey?.message}>
                  <Textarea rows={4} {...profileForm.register("journey")} />
                </FormField>
                <FormField
                  label="Philosophy"
                  error={profileForm.formState.errors.philosophy?.message}
                >
                  <Textarea rows={4} {...profileForm.register("philosophy")} />
                </FormField>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Portfolio Metrics</CardTitle>
              <CardDescription>
                Headline counters shown on the about and overview sections.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FormField
                label="Years experience"
                error={profileForm.formState.errors.yearsExperience?.message}
              >
                <Input type="number" min={0} {...profileForm.register("yearsExperience")} />
              </FormField>
              <FormField
                label="Projects completed"
                error={profileForm.formState.errors.projectsCompleted?.message}
              >
                <Input type="number" min={0} {...profileForm.register("projectsCompleted")} />
              </FormField>
              <FormField
                label="Clients served"
                error={profileForm.formState.errors.clientsServed?.message}
              >
                <Input type="number" min={0} {...profileForm.register("clientsServed")} />
              </FormField>
              <FormField
                label="Articles published"
                error={profileForm.formState.errors.articlesPublished?.message}
              >
                <Input type="number" min={0} {...profileForm.register("articlesPublished")} />
              </FormField>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={saveProfile.isPending}>
              {saveProfile.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              Save profile changes
            </Button>
          </div>
        </form>
      )}

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
          <div>
            <CardTitle>Social Links</CardTitle>
            <CardDescription>
              External profiles rendered in the header, footer, and contact section.
            </CardDescription>
          </div>
          <Button size="sm" variant="outline" onClick={() => openSocialDialog()}>
            <Plus className="size-3.5" />
            Add link
          </Button>
        </CardHeader>

        {linksLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : socialLinks.length === 0 ? (
          <EmptyState
            icon={<Link2 className="size-5" />}
            title="No social links yet"
            description="Add GitHub, LinkedIn, X, or other profiles."
            action={
              <Button size="sm" onClick={() => openSocialDialog()}>
                <Plus className="size-3.5" /> Add social link
              </Button>
            }
            className="border-0 bg-transparent"
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Platform</TableHead>
                <TableHead className="hidden sm:table-cell">URL</TableHead>
                <TableHead>Visible</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {socialLinks.map((link) => (
                <TableRow key={link.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Badge variant="secondary">{link.platform}</Badge>
                      <span className="text-[0.8125rem] font-medium text-foreground">
                        {link.label}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden max-w-xs truncate sm:table-cell">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
                    >
                      <span className="truncate">{link.url}</span>
                      <ExternalLink className="size-3 shrink-0" />
                    </a>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={link.isVisible}
                        onCheckedChange={(checked) =>
                          toggleSocialVisibility.mutate({ id: link.id, isVisible: checked })
                        }
                        aria-label="Toggle visibility"
                      />
                      {link.isVisible ? (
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
                        onClick={() => openSocialDialog(link)}
                        aria-label="Edit social link"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="iconSm"
                        onClick={() => setPendingDelete(link)}
                        aria-label="Delete social link"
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
        open={socialDialog.open}
        onOpenChange={(open) => setSocialDialog({ open })}
        title={socialDialog.link ? "Edit social link" : "Add social link"}
        description="Add a link to your public social or developer profile."
        submitLabel={socialDialog.link ? "Save changes" : "Add link"}
        submitting={saveSocial.isPending}
        onSubmit={socialForm.handleSubmit((values) => saveSocial.mutate(values))}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Platform"
            required
            error={socialForm.formState.errors.platform?.message}
          >
            <Input {...socialForm.register("platform")} placeholder="GitHub" />
          </FormField>
          <FormField label="Label" required error={socialForm.formState.errors.label?.message}>
            <Input {...socialForm.register("label")} placeholder="@fardin" />
          </FormField>
        </div>

        <FormField label="URL" required error={socialForm.formState.errors.url?.message}>
          <Input {...socialForm.register("url")} placeholder="https://github.com/username" />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Icon key"
            hint="Optional"
            error={socialForm.formState.errors.icon?.message}
          >
            <Input {...socialForm.register("icon")} placeholder="github" />
          </FormField>
          <FormField label="Order" error={socialForm.formState.errors.order?.message}>
            <Input type="number" {...socialForm.register("order")} />
          </FormField>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2.5">
          <div>
            <p className="text-xs font-medium text-foreground">Visible on site</p>
            <p className="text-[0.6875rem] text-muted-foreground">
              Show this link in public navigation and footer.
            </p>
          </div>
          <Controller
            control={socialForm.control}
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
        title="Remove social link?"
        description={
          pendingDelete
            ? `This permanently removes "${pendingDelete.platform} (${pendingDelete.label})".`
            : undefined
        }
        confirmLabel="Remove"
        onConfirm={async () => {
          if (pendingDelete) await removeSocial.mutateAsync(pendingDelete.id);
        }}
      />
    </div>
  );
}
