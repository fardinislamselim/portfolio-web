import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value: string | Date, options?: Intl.DateTimeFormatOptions) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatMonthYear(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(date);
}

export function formatDateRange(start: string, end: string | null, current?: boolean) {
  return `${formatMonthYear(start)} — ${current || !end ? "Present" : formatMonthYear(end)}`;
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", { notation: value >= 10000 ? "compact" : "standard" }).format(value);
}

export function relativeTime(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(date);
}

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const API_ORIGIN = process.env.NEXT_PUBLIC_API_ORIGIN ?? "http://localhost:4000";

/** Uploaded assets are served by the API; site assets are served by Next. */
export function mediaUrl(value: string | null | undefined): string {
  if (!value) return "/images/placeholder.svg";
  if (/^https?:\/\//i.test(value) || value.startsWith("data:")) return value;
  if (value.startsWith("/uploads/")) return `${API_ORIGIN.replace(/\/$/, "")}${value}`;
  return value;
}

/** Routes uploaded resumes through the API download proxy so Cloudinary PDFs download cleanly. */
export function resumeDownloadUrl(value: string | null | undefined): string {
  if (!value) return "/documents/md-fardin-islam-selim-resume.pdf";
  if (value.startsWith("/documents/")) return value;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) return `${apiUrl.replace(/\/$/, "")}/resume/download`;
  return `${API_ORIGIN.replace(/\/$/, "")}/api/v1/resume/download`;
}

export function initialsFromName(name: string) {
  return getInitials(name);
}

export function absoluteUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export function readingTimeLabel(minutes: number) {
  return `${minutes} min read`;
}

export function truncate(value: string, length = 120) {
  if (value.length <= length) return value;
  return `${value.slice(0, length).trimEnd()}…`;
}
