import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, MessageSquare } from "lucide-react";
import { getProfile, getServices, getSettings } from "@/lib/api";
import type { Profile, Service, SiteSetting } from "@/types";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { ContactForm } from "@/components/site/contact-form";
import { CopyEmail } from "@/components/site/copy-email";
import { SocialLinks } from "@/components/site/social-links";
import { LocalTime } from "@/components/site/local-time";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a conversation with Md Fardin Islam Selim about a product, a redesign or an API that needs a clearer shape.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [profileResult, settingsResult, servicesResult] = await Promise.allSettled([
    getProfile(),
    getSettings(),
    getServices(),
  ]);

  const profile: Profile | null = profileResult.status === "fulfilled" ? profileResult.value : null;
  const settings: SiteSetting | null =
    settingsResult.status === "fulfilled" ? settingsResult.value : null;
  const services: Service[] = servicesResult.status === "fulfilled" ? servicesResult.value : [];

  const email = profile?.email ?? settings?.contactEmail ?? "hello@fardin.dev";
  const location = profile?.location ?? settings?.location ?? "Dhaka, Bangladesh";

  return (
    <>
      <PageHero
        index="05"
        eyebrow="Contact"
        title="Tell me what you're building."
        description="A sentence about the product and where it hurts is enough to start. I reply to every serious enquiry within one business day."
      />

      <section className="mx-auto w-full max-w-4xl px-6 pb-16">
        <div className="grid gap-10 border-t border-border pt-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div className="space-y-6">
            <Reveal>
              <div>
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
                  Direct
                </p>
                <div className="mt-3">
                  <CopyEmail email={email} />
                </div>
                {profile?.phone && (
                  <p className="mt-2 text-xs text-muted-foreground">{profile.phone}</p>
                )}
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-card p-4">
                  <MapPin className="size-4 text-muted-foreground" />
                  <p className="mt-2 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                    Based in
                  </p>
                  <p className="mt-0.5 text-[0.8125rem] text-foreground">{location}</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                  <Clock className="size-4 text-muted-foreground" />
                  <p className="mt-2 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                    Local time
                  </p>
                  <div className="mt-0.5">
                    <LocalTime timezone={profile?.timezone} />
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <span
                    className={
                      profile?.availability
                        ? "size-1.5 rounded-full bg-emerald-500"
                        : "size-1.5 rounded-full bg-amber-500"
                    }
                  />
                  <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                    {profile?.availability ? "Open for new work" : "Currently booked"}
                  </p>
                </div>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
                  {profile?.availabilityNote ??
                    "Taking on one or two new projects per quarter. Small, well-scoped engagements are welcome."}
                </p>
              </div>
            </Reveal>

            {services.length > 0 && (
              <Reveal delay={0.14}>
                <div>
                  <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                    Ways I can help
                  </p>
                  <ul className="mt-2">
                    {services.slice(0, 4).map((service) => (
                      <li key={service.id}>
                        <Link
                          href="/services"
                          className="group flex items-center justify-between gap-3 border-b border-border py-2.5 text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {service.title}
                          <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}

            {profile && profile.socialLinks.length > 0 && (
              <Reveal delay={0.18}>
                <div>
                  <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                    Elsewhere
                  </p>
                  <div className="mt-3">
                    <SocialLinks links={profile.socialLinks} />
                  </div>
                </div>
              </Reveal>
            )}
          </div>

          <Reveal delay={0.08}>
            <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                  <MessageSquare className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm font-medium text-foreground">Send a message</h2>
                  <p className="text-xs text-muted-foreground">I read and reply to all of them.</p>
                </div>
              </div>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto grid w-full max-w-4xl gap-6 px-6 py-12 sm:grid-cols-3">
          {[
            {
              title: "Project enquiries",
              body: "Share the goal, timeline and budget range. A short brief beats a long one.",
            },
            {
              title: "Collaborations",
              body: "Open to pairing on product work, writing or open-source tooling.",
            },
            {
              title: "Everything else",
              body: "Questions about an article, a talk or a technical decision — always welcome.",
            },
          ].map((item, index) => (
            <Reveal key={item.title} delay={index * 0.04}>
              <div>
                <p className="font-mono text-[0.625rem] text-muted-foreground">0{index + 1}</p>
                <h3 className="mt-2 text-sm font-medium text-foreground">{item.title}</h3>
                <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
