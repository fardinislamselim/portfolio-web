import type { Profile } from "@/types";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { ContactForm } from "./contact-form";
import { CopyEmail } from "./copy-email";
import { SocialLinks } from "./social-links";

interface ContactProps {
  profile: Profile;
}

export function Contact({ profile }: ContactProps) {
  return (
    <section id="contact" className="border-t border-border">
      <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <Reveal>
              <SectionHeading
                index="04"
                eyebrow="Contact"
                title="Get in touch"
                description="Have a role, a product or a problem worth solving? I read every message personally."
              />
            </Reveal>

            <Reveal delay={0.06}>
              <div className="mt-6 space-y-4">
                <CopyEmail email={profile.email} />
                <div className="flex items-center gap-3">
                  <SocialLinks links={profile.socialLinks} />
                  <span className="text-xs text-muted-foreground">
                    {profile.location}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
