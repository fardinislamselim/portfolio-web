import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const statusMap: Record<string, { label: string; variant: "success" | "warning" | "secondary" | "default" | "violet" }> = {
  PUBLISHED: { label: "Published", variant: "success" },
  DRAFT: { label: "Draft", variant: "warning" },
  ARCHIVED: { label: "Archived", variant: "secondary" },
  UNREAD: { label: "Unread", variant: "default" },
  READ: { label: "Read", variant: "secondary" },
  ADMIN: { label: "Admin", variant: "violet" },
  EDITOR: { label: "Editor", variant: "secondary" },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const entry = statusMap[status] ?? { label: status, variant: "secondary" as const };
  return (
    <Badge variant={entry.variant} className={cn("capitalize", className)}>
      {entry.label}
    </Badge>
  );
}
