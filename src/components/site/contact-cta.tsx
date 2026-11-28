import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Profile } from "@/types";
import { Reveal } from "./reveal";
import { cn } from "@/lib/utils";

interface ContactCtaProps {
  profile: Profile;
  className?: string;
}

export function ContactCta({ profile, className }: ContactCtaProps) {
  return (
    <section className={cn("border-t border-border", className)}>
      <div className="mx-auto w-full max-w-4xl px-6 py-14">
        <Reveal>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Let&apos;s build something
              </h2>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                {profile.availability
                  ? "I am open to new roles and product work. Tell me what you are building."
                  : "Currently booked, but always happy to talk about future work."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/contact"
                className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Get in touch
                <ArrowRight className="size-3.5" />
              </Link>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex h-9 items-center rounded-md border border-border bg-card px-4 text-[0.8125rem] font-medium text-foreground transition-colors hover:border-foreground/25"
              >
                Email me
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
