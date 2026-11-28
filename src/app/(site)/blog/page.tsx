import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import { getBlogs, getCategories, getProfile } from "@/lib/api";
import type { Blog, Category, Profile } from "@/types";
import { PageHero } from "@/components/site/page-hero";
import { BlogCard } from "@/components/site/blog-card";
import { Reveal } from "@/components/site/reveal";
import { ContactCta } from "@/components/site/contact-cta";
import { formatDate, mediaUrl, readingTimeLabel, cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Notes on API design, interface craft, PostgreSQL and building maintainable web products — written by Md Fardin Islam Selim.",
};

export const dynamic = "force-dynamic";

interface BlogIndexProps {
  searchParams: Promise<{ category?: string; tag?: string; q?: string }>;
}

export default async function BlogPage({ searchParams }: BlogIndexProps) {
  const params = await searchParams;
  const query = new URLSearchParams({ limit: "100" });
  if (params.category) query.set("category", params.category);
  if (params.tag) query.set("tag", params.tag);
  if (params.q) query.set("q", params.q);

  const [blogsResult, categoriesResult, profileResult] = await Promise.allSettled([
    getBlogs(`?${query.toString()}`),
    getCategories(),
    getProfile(),
  ]);

  const posts: Blog[] = blogsResult.status === "fulfilled" ? blogsResult.value.data : [];
  const categories: Category[] =
    categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const profile: Profile | null =
    profileResult.status === "fulfilled" ? profileResult.value : null;

  const activeFilter = params.category ?? params.tag ?? null;
  const featured = !activeFilter && !params.q ? posts.find((post) => post.featured) : undefined;
  const remaining = featured ? posts.filter((post) => post.id !== featured.id) : posts;
  const usedCategories = categories.filter((category) =>
    posts.some((post) => post.category?.slug === category.slug),
  );

  return (
    <>
      <PageHero
        index="06"
        eyebrow="Writing"
        title="Notes on building carefully."
        description="Long-form thinking on API design, interface details and the unglamorous parts of shipping software. Written to be useful, not to fill a feed."
        aside={
          <form action="/blog" className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="q"
              defaultValue={params.q}
              placeholder="Search articles"
              aria-label="Search articles"
              className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 text-[0.8125rem] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-foreground/40"
            />
          </form>
        }
      />

      <section className="mx-auto w-full max-w-4xl px-6 pb-16">
        <div className="flex flex-col gap-3 border-y border-border py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
            <Link
              href="/blog"
              className={cn(
                "shrink-0 rounded-md px-2.5 py-1.5 text-[0.8125rem] transition-colors",
                !activeFilter
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              All writing
            </Link>
            {usedCategories.map((category) => (
              <Link
                key={category.id}
                href={`/blog?category=${category.slug}`}
                className={cn(
                  "shrink-0 rounded-md px-2.5 py-1.5 text-[0.8125rem] transition-colors",
                  params.category === category.slug
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                {category.name}
              </Link>
            ))}
          </div>
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
            {posts.length} article{posts.length === 1 ? "" : "s"}
            {params.q ? ` for “${params.q}”` : ""}
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <p className="text-sm text-foreground">No articles found.</p>
            <p className="mt-1.5 text-[0.8125rem] text-muted-foreground">
              Try a different search term or browse everything.
            </p>
            <Link
              href="/blog"
              className="mt-5 inline-flex rounded-md border border-border px-3 py-1.5 text-xs text-foreground transition-colors hover:border-foreground/25"
            >
              Clear filters
            </Link>
          </div>
        ) : (
          <>
            {featured && (
              <Reveal className="mt-8">
                <article className="group overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/25">
                  <div className="grid sm:grid-cols-[0.9fr_1.1fr]">
                    <Link
                      href={`/blog/${featured.slug}`}
                      className="relative block border-b border-border bg-muted sm:border-b-0 sm:border-r"
                      tabIndex={-1}
                      aria-hidden
                    >
                      <Image
                        src={mediaUrl(featured.coverImage)}
                        alt=""
                        width={1200}
                        height={700}
                        className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:h-full"
                        unoptimized={featured.coverImage?.endsWith(".svg")}
                      />
                    </Link>

                    <div className="flex flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center gap-2 font-mono text-[0.625rem] text-muted-foreground">
                          {featured.category && <span>{featured.category.name}</span>}
                          {featured.category && <span className="text-border">/</span>}
                          <span>{readingTimeLabel(featured.readingTime)}</span>
                        </div>
                        <h2 className="mt-2 text-lg font-medium leading-snug tracking-tight text-foreground">
                          <Link href={`/blog/${featured.slug}`} className="hover:underline">
                            {featured.title}
                          </Link>
                        </h2>
                        <p className="mt-2 line-clamp-3 text-[0.8125rem] leading-relaxed text-muted-foreground">
                          {featured.excerpt}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-border pt-4 font-mono text-[0.625rem] text-muted-foreground">
                        <span>{formatDate(featured.publishedAt ?? featured.createdAt)}</span>
                        <span className="inline-flex items-center gap-1 text-foreground">
                          Read article <ArrowUpRight className="size-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {remaining.map((post, index) => (
                <Reveal key={post.id} delay={index * 0.04}>
                  <BlogCard post={post} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </section>

      {profile && <ContactCta profile={profile} />}
    </>
  );
}
