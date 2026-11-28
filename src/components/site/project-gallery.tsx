"use client";

import { useState } from "react";
import Image from "next/image";
import { mediaUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ProjectGalleryProps {
  title: string;
  thumbnail: string;
  images: string[];
}

export function ProjectGallery({ title, thumbnail, images }: ProjectGalleryProps) {
  const all = [thumbnail, ...images].filter(Boolean);
  const [active, setActive] = useState(all[0]);

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
        <Image
          src={mediaUrl(active)}
          alt={`${title} — project screenshot`}
          width={1600}
          height={1000}
          className="aspect-video w-full object-cover"
          unoptimized={active?.endsWith(".svg")}
          priority
        />
      </div>

      {all.length > 1 && (
        <div className="mt-2.5 grid grid-cols-4 gap-2.5 sm:grid-cols-5">
          {all.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(image)}
              aria-label={`View ${title} image ${index + 1}`}
              aria-pressed={active === image}
              className={cn(
                "relative overflow-hidden rounded-md border transition-opacity",
                active === image
                  ? "border-foreground/40 opacity-100"
                  : "border-border opacity-60 hover:opacity-100",
              )}
            >
              <Image
                src={mediaUrl(image)}
                alt=""
                width={400}
                height={260}
                className="aspect-video w-full object-cover"
                unoptimized={image?.endsWith(".svg")}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
