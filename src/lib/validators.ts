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
  resumeUrl: z.string().optional(),
  availability: z.boolean(),
  availabilityNote: z.string().trim().max(160),
  yearsExperience: z.coerce.number().int().min(0).max(60),
  projectsCompleted: z.coerce.number().int().min(0).max(1000),
  clientsServed: z.coerce.number().int().min(0).max(1000),
  articlesPublished: z.coerce.number().int().min(0).max(1000),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

export const settingsFormSchema = z.object({
  siteName: z.string().trim().min(2).max(120),
  seoTitle: z.string().trim().min(5).max(160),
  seoDescription: z.string().trim().min(20).max(320),
  keywords: z.string().optional(),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().optional(),
  location: z.string().optional(),
  footerText: z.string().optional(),
  logoUrl: z.string().optional(),
  faviconUrl: z.string().optional(),
  ogImageUrl: z.string().optional(),
  theme: z.enum(["DARK", "LIGHT", "SYSTEM"]),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour"),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour"),
  availability: z.boolean(),
  maintenanceMode: z.boolean(),
  googleAnalyticsId: z.string().optional(),
  githubUrl: z.string().optional(),
  linkedinUrl: z.string().optional(),
  twitterUrl: z.string().optional(),
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;
