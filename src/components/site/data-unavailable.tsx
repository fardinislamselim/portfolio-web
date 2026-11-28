import { AlertCircle } from "lucide-react";

export function DataUnavailable({ label = "content" }: { label?: string }) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <div className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
        <AlertCircle className="size-4" />
      </div>
      <h2 className="mt-4 text-sm font-medium text-foreground">
        This {label} is taking a moment
      </h2>
      <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
        The portfolio API did not respond. If you are running this locally, make sure the API is
        running on port 4000 and the database is seeded.
      </p>
      <a
        href=""
        className="mt-5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground transition-colors hover:border-foreground/25"
      >
        Try again
      </a>
    </div>
  );
}
