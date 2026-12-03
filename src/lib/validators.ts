import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Please share your name").max(120),
  email: z.string().trim().email("Enter a valid email address"),
  subject: z.string().trim().min(3, "Add a short subject").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Tell me a little more — at least 10 characters")
    .max(5000, "Please keep it under 5000 characters"),
  website: z.string().max(200).optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const loginFormSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const projectFormSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(140),
  slug: z.string().trim().max(120).optional(),
  summary: z.string().trim().min(20, "Write at least 20 characters").max(500),
  description: z.string().trim().min(20, "Write at least 20 characters").max(12000),
  content: z.string().optional(),
  thumbnail: z.string().min(1, "Upload a thumbnail"),
  images: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  features: z.array(z.string()).optional(),
  categoryId: z.string().optional(),
  liveUrl: z.string().optional(),
  repoUrl: z.string().optional(),
  role: z.string().optional(),
  client: z.string().optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  featured: z.boolean().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  order: z.coerce.number().int().min(0).optional(),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export const blogFormSchema = z.object({
  title: z.string().trim().min(5, "Title is required").max(180),
  slug: z.string().trim().max(160).optional(),
  excerpt: z.string().trim().min(20, "Write at least 20 characters").max(500),
  content: z.string().min(20, "Write some content before saving"),
  coverImage: z.string().optional(),
  categoryId: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  featured: z.boolean().optional(),
  readingTime: z.coerce.number().int().min(1).max(120).optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export type BlogFormValues = z.infer<typeof blogFormSchema>;

export const profileFormSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  title: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(240),
  shortBio: z.string().trim().min(10).max(600),
  bio: z.string().trim().min(20).max(8000),
  careerObjective: z.string().optional(),
  journey: z.string().optional(),
  philosophy: z.string().optional(),
  location: z.string().trim().min(2).max(160),
  email: z.string().trim().email(),
  phone: z.string().optional(),
  timezone: z.string().trim().max(64),
  avatarUrl: z.string().optional(),
  heroImageUrl: z.string().optional(),
  resumeUrl: z.string().optional(),
  availability: z.boolean(),
  availabilityNote: z.string().trim().max(160),
  yearsExperience: z.coerce.number().int().min(0).max(60),
  projectsCompleted: z.coerce.number().int().min(0).max(1000),
  clientsServed: z.coerce.number().int().min(0).max(1000),
  articlesPublished: z.coerce.number().int().min(0).max(1000),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

const optionalUrlOrPath = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) => value === "" || value.startsWith("/") || /^https?:\/\/[^\s]+$/i.test(value),
    "Enter a valid URL starting with http(s):// or /",
  )
  .optional();

export const settingsFormSchema = z.object({
  siteName: z.string().trim().min(2, "Site name must be at least 2 characters").max(120),
  seoTitle: z.string().trim().min(5, "SEO title must be at least 5 characters").max(160),
  seoDescription: z
    .string()
    .trim()
    .max(320, "Keep SEO description under 320 characters")
    .refine(
      (value) => value.length === 0 || value.length >= 20,
      "Write at least 20 characters or leave blank",
    ),
  keywords: z.array(z.string().trim().min(1).max(50)).max(30).optional(),
  contactEmail: z.string().trim().email("Enter a valid email address"),
  contactPhone: z.string().trim().max(40).optional(),
  location: z.string().trim().max(160).optional(),
  footerText: z.string().trim().max(300).optional(),
  logoUrl: optionalUrlOrPath,
  faviconUrl: optionalUrlOrPath,
  ogImageUrl: optionalUrlOrPath,
  theme: z.enum(["DARK", "LIGHT", "SYSTEM"]),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour, e.g. #5B8CFF"),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour, e.g. #9B6BFF"),
  availability: z.boolean(),
  maintenanceMode: z.boolean(),
  googleAnalyticsId: z.string().trim().max(40).optional(),
  githubUrl: optionalUrlOrPath,
  linkedinUrl: optionalUrlOrPath,
  twitterUrl: optionalUrlOrPath,
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(10, "Use at least 10 characters")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/[a-z]/, "Include a lowercase letter")
      .regex(/[0-9]/, "Include a number"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
