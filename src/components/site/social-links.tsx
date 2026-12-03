import Link from "next/link";
import { FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { FiGlobe, FiMail } from "react-icons/fi";
import type { SocialLink } from "@/types";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  "linkedin-in": FaLinkedinIn,
  falinkedinin: FaLinkedinIn,
  x: FaXTwitter,
  twitter: FaXTwitter,
  email: FiMail,
  mail: FiMail,
  website: FiGlobe,
  globe: FiGlobe,
};

function resolveSocialIcon(link: SocialLink) {
  const key = (link.icon?.trim() || link.platform.trim()).toLowerCase();
  if (iconMap[key]) return iconMap[key];

  const combined = `${key} ${link.label} ${link.url}`.toLowerCase();
  if (combined.includes("github")) return FaGithub;
  if (combined.includes("linkedin")) return FaLinkedinIn;
  if (combined.includes("twitter") || combined.includes("x.com")) return FaXTwitter;
  if (combined.includes("mailto:") || combined.includes("email")) return FiMail;
  return FiGlobe;
}

interface SocialLinksProps {
  links: SocialLink[];
  className?: string;
  iconClassName?: string;
}

export function SocialLinks({ links, className, iconClassName }: SocialLinksProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {links.map((link) => {
        const Icon = resolveSocialIcon(link);
        const isExternal = link.url.startsWith("http");
        return (
          <Link
            key={link.id}
            href={link.url}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            aria-label={link.label}
            className="flex size-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
          >
            <Icon className={cn("size-3.5", iconClassName)} />
          </Link>
        );
      })}
    </div>
  );
}
