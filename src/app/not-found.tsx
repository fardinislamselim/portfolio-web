import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
      <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground">
        404
      </p>
      <h1 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
        This page isn&apos;t on the map.
      </h1>
      <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
        The link may be old, or the page may have moved. Head back home or browse the work.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <ArrowLeft className="size-3.5" />
          Back home
        </Link>
        <Link
          href="/projects"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-4 text-[0.8125rem] font-medium text-foreground transition-colors hover:border-foreground/25"
        >
          View projects
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
