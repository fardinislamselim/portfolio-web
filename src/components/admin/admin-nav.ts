import type { ComponentType } from "react";
import {
  Award,
  Briefcase,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Mail,
  Newspaper,
  Quote,
  Settings,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  exact?: boolean;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const adminNav: AdminNavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "Content",
    items: [
      { label: "Projects", href: "/admin/projects", icon: FolderKanban },
      { label: "Blog", href: "/admin/blog", icon: Newspaper },
      { label: "Skills", href: "/admin/skills", icon: Wrench },
      { label: "Experience", href: "/admin/experience", icon: Briefcase },
      { label: "Education", href: "/admin/education", icon: GraduationCap },
      { label: "Certifications", href: "/admin/certifications", icon: Award },
      { label: "Services", href: "/admin/services", icon: Sparkles },
      { label: "Testimonials", href: "/admin/testimonials", icon: Quote },
    ],
  },
  {
    label: "Site",
    items: [
      { label: "Messages", href: "/admin/messages", icon: Mail },
      { label: "Profile", href: "/admin/profile", icon: User },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

export function findNavItem(pathname: string): AdminNavItem | undefined {
  const items = adminNav.flatMap((group) => group.items);
  return (
    items
      .filter((item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href)))
      .sort((a, b) => b.href.length - a.href.length)[0] ?? undefined
  );
}
