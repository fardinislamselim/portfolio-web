"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Download, Menu, X } from "lucide-react";
import type { Profile } from "@/types";
import { cn, mediaUrl } from "@/lib/utils";
import { ThemeSwitch } from "./theme-switch";

const links = [
  { label: "Projects", href: "/projects" },
  { label: "Skills", href: "/skills" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Blogs", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export function Navbar({ profile }: { profile: Profile | null }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const reduceMotion = useReducedMotion();
  const resumeUrl = profile?.resumeUrl
    ? mediaUrl(profile.resumeUrl)
    : "/documents/md-fardin-islam-selim-resume.pdf";

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between gap-4 px-6">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-sm text-sm font-semibold tracking-tight text-foreground"
          aria-label="Home"
        >
          <span className="flex size-6 items-center justify-center rounded-md border border-border bg-card text-[0.6875rem] font-semibold">
            F
          </span>
          <span>{profile?.fullName?.split(" ").slice(0, 2).join(" ") ?? "Fardin Selim"}</span>
          <span className="size-1 rounded-full bg-brand" aria-hidden />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-[0.8125rem] transition-colors",
                isActive(link.href)
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <a
            href={resumeUrl}
            download
            className="hidden h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[0.75rem] font-medium text-foreground transition-colors hover:border-foreground/25 hover:bg-muted sm:inline-flex"
          >
            <Download className="size-3.5" />
            Resume
          </a>
          <ThemeSwitch />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="flex size-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={reduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="border-t border-border bg-background md:hidden"
          >
            <nav aria-label="Mobile" className="mx-auto w-full max-w-4xl px-6 py-4">
              <ul className="space-y-0.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-md px-2.5 py-2.5 text-sm transition-colors",
                        isActive(link.href)
                          ? "bg-muted font-medium text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      {link.label}
                      <ArrowUpRight className="size-3.5 opacity-50" />
                    </Link>
                  </li>
                ))}
              </ul>
              <a
                href={resumeUrl}
                download
                className="mt-3 flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-card text-sm font-medium text-foreground"
              >
                <Download className="size-4" />
                Download resume
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
