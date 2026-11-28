import type {
  Blog,
  Category,
  Certification,
  Education,
  Experience,
  PaginationMeta,
  Profile,
  Project,
  Resume,
  Service,
  SiteSetting,
  Skill,
  SkillCategory,
  Tag,
  Testimonial,
} from "@/types";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api/v1";

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<{ data: T; meta?: PaginationMeta }> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      cache: "no-store",
      headers: { Accept: "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError("The API is unreachable. Please try again shortly.", 503, "NETWORK_ERROR");
  }

  let body: ApiEnvelope<T> | null = null;
  try {
    body = (await response.json()) as ApiEnvelope<T>;
  } catch {
    // fall through to status handling
  }

  if (!response.ok || !body?.success) {
    throw new ApiError(body?.message ?? "Request failed", response.status, body?.message);
  }

  return { data: body.data, meta: body.meta };
}

export async function apiGet<T>(path: string): Promise<T> {
  return (await apiFetch<T>(path)).data;
}

export async function apiGetWithMeta<T>(
  path: string,
): Promise<{ data: T; meta?: PaginationMeta }> {
  return apiFetch<T>(path);
}

/* -------------------------------------------------------------------------- */
/* Typed public reads                                                        */
/* -------------------------------------------------------------------------- */

export const getProfile = () => apiGet<Profile>("/profile");
export const getSettings = () => apiGet<SiteSetting>("/settings");
export const getResume = () => apiGet<Resume | null>("/resume");

export const getProjects = (query = "?limit=100") =>
  apiGetWithMeta<Project[]>(`/projects${query}`);
export const getProject = (slug: string) => apiGet<Project>(`/projects/${slug}`);

export const getSkillCategories = () => apiGet<SkillCategory[]>("/skills/categories");
export const getSkills = () => apiGet<Skill[]>("/skills");
export const getExperiences = () => apiGet<Experience[]>("/experiences");
export const getEducations = () => apiGet<Education[]>("/educations");
export const getCertifications = () => apiGet<Certification[]>("/certifications");
export const getServices = () => apiGet<Service[]>("/services");
export const getTestimonials = (featured = false) =>
  apiGet<Testimonial[]>(`/testimonials${featured ? "?featured=true" : ""}`);

export const getBlogs = (query = "?limit=100") => apiGetWithMeta<Blog[]>(`/blogs${query}`);
export const getBlog = (slug: string) => apiGet<Blog>(`/blogs/${slug}`);
export const getCategories = () => apiGet<Category[]>("/categories");
export const getTags = () => apiGet<Tag[]>("/tags");
