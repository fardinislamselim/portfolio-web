import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { getProfile, getServices } from "@/lib/api";
import type { Profile, Service } from "@/types";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { TechIcon } from "@/components/site/tech-icon";
import { ContactCta } from "@/components/site/contact-cta";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Product engineering services from Md Fardin Islam Selim — full-stack builds, API architecture, performance work and interface design for web products.",
};

export const dynamic = "force-dynamic";

const process = [
  {
    step: "01",
    title: "Understand",
    body: "A short call, a written brief and the awkward questions. We agree on the problem before touching a framework.",
  },
  {
    step: "02",
    title: "Shape",
    body: "Scope, data model, interface direction and a plan with visible checkpoints. No surprise invoices.",
  },
  {
    step: "03",
    title: "Build",
    body: "Small, reviewable increments with a staging environment you can click through from week one.",
  },
  {
    step: "04",
    title: "Hand over",
    body: "Deployment, documentation, and a codebase your next developer will thank you for.",
  },
];

export default async function ServicesPage() {
  const [servicesResult, profileResult] = await Promise.allSettled([getServices(), getProfile()]);

  const services: Service[] = servicesResult.status === "fulfilled" ? servicesResult.value : [];
  const profile: Profile | null = profileResult.status === "fulfilled" ? profileResult.value : null;

  return (
    <>
      <PageHero
        index="04"
        eyebrow="Services"
        title="From a rough idea to a shipped product."
        description="I work with founders, studios and product teams as an embedded engineer — owning the interface, the API and the decisions in between."
        aside={
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5">
              <span
                className={
                  profile?.availability
                    ? "size-1.5 rounded-full bg-emerald-500"
                    : "size-1.5 rounded-full bg-amber-500"
                }
              />
              <span className="text-xs text-muted-foreground">
                {profile?.availability ? "Accepting projects" : "Currently booked"}
              </span>
            </div>
            <Link
              href="/contact"
              className="inline-flex h-9 items-center justify-between gap-6 rounded-md bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Start a project
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-4xl px-6 pb-14">
        {services.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center text-sm text-muted-foreground">
            Services will appear here once published.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {services.map((service, index) => (
              <Reveal key={service.id} delay={index * 0.04}>
                <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/25">
                  <div className="flex items-start justify-between">
                    <span className="flex size-9 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                      <TechIcon name={service.icon} className="size-4" />
                    </span>
                    <span className="font-mono text-[0.625rem] text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h2 className="mt-4 text-base font-medium tracking-tight text-foreground">
                    {service.title}
                  </h2>
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>

                  {service.features.length > 0 && (
                    <ul className="mt-4 grid gap-1.5">
                      {service.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex gap-2 text-[0.8125rem] leading-relaxed text-muted-foreground"
                        >
                          <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-4 border-t border-border pt-4 mt-5">
                    <div>
                      <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                        Starting at
                      </p>
                      <p className="mt-0.5 text-[0.8125rem] text-foreground">
                        {service.startingPrice ?? "Let's scope it"}
                      </p>
                    </div>
                    <Link
                      href="/contact"
                      className="group inline-flex items-center gap-1.5 text-[0.8125rem] text-foreground transition-colors hover:text-muted-foreground"
                    >
                      Enquire
                      <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-border">
        <div className="mx-auto w-full max-w-4xl px-6 py-12">
          <h2 className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
            How it works
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((phase, index) => (
              <Reveal key={phase.step} delay={index * 0.04}>
                <div className="h-full rounded-lg border border-border bg-card p-4">
                  <span className="font-mono text-[0.625rem] text-muted-foreground">{phase.step}</span>
                  <h3 className="mt-2 text-sm font-medium text-foreground">{phase.title}</h3>
                  <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">
                    {phase.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {profile && <ContactCta profile={profile} />}
    </>
  );
}
