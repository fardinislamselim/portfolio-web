import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { getBlog, getBlogs, getProfile } from "@/lib/api";
import type { Blog, Profile } from "@/types";
import { formatDate, mediaUrl, readingTimeLabel } from "@/lib/utils";
import { Reveal } from "@/components/site/reveal";
import { ReadingProgress } from "@/components/site/reading-progress";
import { ShareArticle } from "@/components/site/share-article";
import { BlogCard } from "@/components/site/blog-card";
import { ContactCta } from "@/components/site/contact-cta";

export const dynamic = "force-dynamic";

interface BlogDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BlogDetailProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await getBlog(slug);
    return {
      title: post.seoTitle ?? post.title,
      description: post.seoDescription ?? post.excerpt,
      openGraph: {
        type: "article",
        title: post.title,
        description: post.excerpt,
        publishedTime: post.publishedAt ?? undefined,
        images: post.coverImage ? [{ url: post.coverImage }] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: post.excerpt,
        images: post.coverImage ? [post.coverImage] : undefined,
      },
    };
  } catch {
    return { title: "Article" };
  }
}

export default async function BlogDetailPage({ params }: BlogDetailProps) {
  const { slug } = await params;

  const [postResult, blogsResult, profileResult] = await Promise.allSettled([
    getBlog(slug),
    getBlogs("?limit=100"),
    getProfile(),
  ]);

  if (postResult.status !== "fulfilled") {
    notFound();
  }

  const post: Blog = postResult.value;
  const allPosts: Blog[] = blogsResult.status === "fulfilled" ? blogsResult.value.data : [];
  const profile: Profile | null =
    profileResult.status === "fulfilled" ? profileResult.value : null;

  const related = allPosts
    .filter((item) => item.id !== post.id)
    .sort(
      (a, b) => Number(b.categoryId === post.categoryId) - Number(a.categoryId === post.categoryId),
    )
    .slice(0, 2);

  return (
    <>
      <ReadingProgress />

      <article>
        <header className="mx-auto w-full max-w-3xl px-6 pb-8 pt-14 sm:pt-20">
          <Reveal>
            <Link
              href="/blog"
              className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              All writing
            </Link>
          </Reveal>

          <Reveal delay={0.04}>
            <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] text-muted-foreground">
              {post.category && <span>{post.category.name}</span>}
              {post.category && <span className="text-border">/</span>}
              <span>{formatDate(post.publishedAt ?? post.createdAt)}</span>
              <span className="text-border">/</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" /> {readingTimeLabel(post.readingTime)}
              </span>
            </div>

            <h1 className="mt-3 text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-foreground sm:text-4xl">
              {post.title}
            </h1>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="mt-4 text-pretty text-[0.9375rem] leading-relaxed text-muted-foreground">
              {post.excerpt}
            </p>
          </Reveal>
        </header>

        <div className="mx-auto w-full max-w-4xl px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
              <Image
                src={mediaUrl(post.coverImage)}
                alt={`${post.title} cover`}
                width={1600}
                height={900}
                priority
                className="aspect-video w-full object-cover"
                unoptimized={post.coverImage?.endsWith(".svg")}
              />
            </div>
          </Reveal>
        </div>

        <div className="mx-auto w-full max-w-3xl px-6 pb-16 pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {post.tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/blog?tag=${tag.slug}`}
                  className="rounded-full border border-border px-2 py-0.5 font-mono text-[0.625rem] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
            <ShareArticle title={post.title} />
          </div>

          <div className="prose-fardin mt-8" dangerouslySetInnerHTML={{ __html: post.content }} />

          <div className="mt-12 rounded-xl border border-border bg-card p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {profile?.avatarUrl && (
                <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-border">
                  <Image
                    src={mediaUrl(profile.avatarUrl)}
                    alt={profile.fullName}
                    fill
                    sizes="48px"
                    className="object-cover"
                    unoptimized={profile.avatarUrl.endsWith(".svg")}
                  />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-foreground">
                  {profile?.fullName ?? "Md Fardin Islam Selim"}
                </p>
                <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
                  {profile?.title ?? "Full Stack Web Developer"} ·{" "}
                  {profile?.shortBio ?? "Writing about the craft of building for the web."}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
                  <Link href="/about" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    About the author
                  </Link>
                  <Link href="/contact" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    Work together
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-border pt-5">
            <Link
              href="/blog"
              className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Back to writing
            </Link>
            <Link
              href="/contact"
              className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Get in touch
              <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-border">
          <div className="mx-auto w-full max-w-4xl px-6 py-14">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">Keep reading</h2>
              <Link
                href="/blog"
                className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                All articles
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <BlogCard key={item.id} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {profile && <ContactCta profile={profile} />}
    </>
  );
}
