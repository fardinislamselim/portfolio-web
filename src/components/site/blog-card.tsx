import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Blog } from "@/types";
import { formatDate, mediaUrl, readingTimeLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface BlogCardProps {
  post: Blog;
  index?: number;
  className?: string;
}

export function BlogCard({ post, className }: BlogCardProps) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors duration-200 hover:border-foreground/25",
        className,
      )}
    >
      <Link href={`/blog/${post.slug}`} className="relative block border-b border-border bg-muted" tabIndex={-1} aria-hidden>
        <div className="relative aspect-video overflow-hidden">
          <Image
            src={mediaUrl(post.coverImage)}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 420px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            unoptimized={post.coverImage?.endsWith(".svg")}
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 font-mono text-[0.625rem] text-muted-foreground">
          {post.category && <span>{post.category.name}</span>}
          {post.category && <span className="text-border" aria-hidden>/</span>}
          <span>{readingTimeLabel(post.readingTime)}</span>
        </div>

        <h3 className="mt-2 text-[0.9375rem] font-medium leading-snug tracking-tight text-foreground">
          <Link href={`/blog/${post.slug}`} className="hover:underline">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
          {post.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between pt-5 font-mono text-[0.625rem] text-muted-foreground">
          <span>{formatDate(post.publishedAt ?? post.createdAt)}</span>
          <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </div>
    </article>
  );
}
