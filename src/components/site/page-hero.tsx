import { Reveal } from "./reveal";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  index?: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}

export function PageHero({
  index,
  eyebrow,
  title,
  description,
  aside,
  className,
}: PageHeroProps) {
  return (
    <section className={cn("mx-auto w-full max-w-4xl px-6 pb-10 pt-14 sm:pt-20", className)}>
      <Reveal>
        <p className="flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground">
          {index && <span className="text-foreground">{index}</span>}
          {index && <span className="text-border" aria-hidden>/</span>}
          {eyebrow}
        </p>
      </Reveal>

      <div className={cn("mt-4 grid gap-8", aside && "lg:grid-cols-[1fr_auto] lg:items-end")}>
        <div>
          <Reveal delay={0.04}>
            <h1 className="text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-foreground sm:text-4xl">
              {title}
            </h1>
          </Reveal>
          {description && (
            <Reveal delay={0.08}>
              <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                {description}
              </p>
            </Reveal>
          )}
        </div>
        {aside && <Reveal delay={0.12}>{aside}</Reveal>}
      </div>
    </section>
  );
}
