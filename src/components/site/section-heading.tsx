import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  index?: string;
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="max-w-xl">
        {(index || eyebrow) && (
          <p className="flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground">
            {index && <span className="text-foreground">{index}</span>}
            {index && eyebrow && <span className="text-border" aria-hidden>/</span>}
            {eyebrow}
          </p>
        )}
        <h2 className="mt-2 text-balance text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-2.5 text-pretty text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
