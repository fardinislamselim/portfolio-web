/**
 * Shared, runtime-free domain contracts.
 *
 * These types are consumed with `import type` by both the Express API and the
 * Next.js applications, keeping the wire format of the platform in one place.
 */

export type Role = "ADMIN" | "EDITOR";
export type PublishStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type MessageStatus = "UNREAD" | "READ" | "ARCHIVED";
export type ProficiencyLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";
export type EmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "FREELANCE" | "INTERNSHIP";
export type ThemePreference = "DARK" | "LIGHT" | "SYSTEM";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

export interface ApiFailure {
  success: false;
  message: string;
  code?: string;
  errors?: { path: string; message: string }[];
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export interface SocialLink {
  id: string;
  profileId: string;
  platform: string;
  label: string;
  url: string;
  icon: string | null;
  order: number;
  isVisible: boolean;
}

export interface Profile {
  id: string;
  fullName: string;
  title: string;
  tagline: string;
  shortBio: string;
  bio: string;
  careerObjective: string | null;
  journey: string | null;
  philosophy: string | null;
  location: string;
  email: string;
  phone: string | null;
  timezone: string;
  avatarUrl: string | null;
  heroImageUrl: string | null;
  resumeUrl: string | null;
  availability: boolean;
  availabilityNote: string;
  yearsExperience: number;
  projectsCompleted: number;
  clientsServed: number;
  articlesPublished: number;
  socialLinks: SocialLink[];
  updatedAt: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  order: number;
  skills?: Skill[];
  _count?: { skills: number };
}

export interface Skill {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  category?: Pick<SkillCategory, "id" | "name" | "slug">;
  level: ProficiencyLevel;
  percentage: number;
  icon: string | null;
  description: string | null;
  years: number | null;
  order: number;
  isVisible: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  order: number;
  _count?: { blogs?: number; projects?: number };
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  content: string | null;
  thumbnail: string;
  images: string[];
  technologies: string[];
  features: string[];
  categoryId: string | null;
  category?: Category | null;
  liveUrl: string | null;
  repoUrl: string | null;
  role: string | null;
  client: string | null;
  year: number | null;
  featured: boolean;
  status: PublishStatus;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  employmentType: EmploymentType;
  location: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
  summary: string | null;
  achievements: string[];
  technologies: string[];
  companyUrl: string | null;
  companyLogo: string | null;
  order: number;
  isVisible: boolean;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
  grade: string | null;
  description: string | null;
  logo: string | null;
  order: number;
  isVisible: boolean;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate: string | null;
  credentialId: string | null;
  credentialUrl: string | null;
  image: string | null;
  order: number;
  isVisible: boolean;
}

export interface Service {
  id: string;
  title: string;
  slug: string;
  description: string;
  longDescription: string | null;
  icon: string;
  features: string[];
  startingPrice: string | null;
  order: number;
  isVisible: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  designation: string;
  company: string | null;
  avatarUrl: string | null;
  content: string;
  rating: number;
  featured: boolean;
  order: number;
  isVisible: boolean;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  categoryId: string | null;
  category: Category | null;
  authorId: string;
  author?: { id: string; name: string; avatarUrl: string | null };
  tags: Tag[];
  status: PublishStatus;
  featured: boolean;
  readingTime: number;
  views: number;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface SiteSetting {
  id: string;
  siteName: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  ogImageUrl: string | null;
  theme: ThemePreference;
  primaryColor: string;
  accentColor: string;
  resumeUrl: string | null;
  contactEmail: string;
  contactPhone: string | null;
  location: string | null;
  footerText: string | null;
  availability: boolean;
  maintenanceMode: boolean;
  googleAnalyticsId: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  updatedAt: string;
}

export interface Resume {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  isActive: boolean;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl: string | null;
  lastLoginAt: string | null;
}

export interface DashboardStats {
  projects: { total: number; published: number; drafts: number; featured: number };
  skills: { total: number; categories: number };
  blogs: { total: number; published: number; drafts: number };
  messages: { total: number; unread: number };
  experiences: number;
  testimonials: number;
  services: number;
  views: number;
  recentMessages: Message[];
  recentProjects: Pick<Project, "id" | "title" | "slug" | "status" | "updatedAt" | "thumbnail">[];
  recentBlogs: Pick<Blog, "id" | "title" | "slug" | "status" | "updatedAt">[];
  viewsByMonth: { month: string; views: number }[];
  messagesByMonth: { month: string; count: number }[];
  projectsByCategory: { name: string; value: number }[];
}
