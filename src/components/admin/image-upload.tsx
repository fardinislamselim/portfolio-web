"use client";

import * as React from "react";
import Image from "next/image";
import { ImagePlus, Link2, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { mediaUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  value?: string | null;
  onChange: (value: string) => void;
  label?: string;
  aspect?: "video" | "square" | "portrait" | "wide";
  className?: string;
}

const aspectClass: Record<string, string> = {
  video: "aspect-video",
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  wide: "aspect-[21/9]",
};

export function ImageUpload({
  value,
  onChange,
  label = "Image",
  aspect = "video",
  className,
}: ImageUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);
  const [urlMode, setUrlMode] = React.useState(false);
  const [urlValue, setUrlValue] = React.useState("");

  const upload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("That file is not an image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Images must be under 5MB");
      return;
    }
    setUploading(true);
    try {
      const result = await apiClient.upload<{ url: string }>("/uploads/image", file);
      onChange(result.url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error("Upload failed", {
        description: error instanceof ApiClientError ? error.message : "Please try again.",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[0.8125rem] font-medium text-foreground">{label}</span>
        <button
          type="button"
          onClick={() => setUrlMode((mode) => !mode)}
          className="inline-flex items-center gap-1 text-[0.6875rem] text-muted-foreground transition-colors hover:text-foreground"
        >
          <Link2 className="size-3" />
          {urlMode ? "Upload file" : "Use URL"}
        </button>
      </div>

      {urlMode ? (
        <div className="flex gap-2">
          <Input
            value={urlValue}
            onChange={(event) => setUrlValue(event.target.value)}
            placeholder="https://… or /images/cover.svg"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (urlValue.trim()) {
                onChange(urlValue.trim());
                setUrlValue("");
                setUrlMode(false);
              }
            }}
          >
            Set
          </Button>
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            const file = event.dataTransfer.files?.[0];
            if (file) void upload(file);
          }}
          className={cn(
            "relative overflow-hidden rounded-xl border border-dashed transition-colors",
            dragOver ? "border-primary bg-primary/5" : "border-border bg-muted/30",
          )}
        >
          {value ? (
            <div className={cn("relative w-full", aspectClass[aspect])}>
              <Image
                src={mediaUrl(value)}
                alt=""
                fill
                sizes="480px"
                className="object-cover"
                unoptimized={value.endsWith(".svg")}
              />
              <div className="absolute inset-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/60 to-transparent p-3 opacity-0 transition-opacity hover:opacity-100">
                <span className="truncate font-mono text-[0.625rem] text-white/80">{value}</span>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    size="iconSm"
                    variant="secondary"
                    onClick={() => inputRef.current?.click()}
                    aria-label="Replace image"
                  >
                    <ImagePlus className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="iconSm"
                    variant="destructive"
                    onClick={() => onChange("")}
                    aria-label="Remove image"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={cn(
                "flex w-full flex-col items-center justify-center gap-2 px-4 py-8 text-center",
                aspectClass[aspect],
              )}
            >
              {uploading ? (
                <Loader2 className="size-5 animate-spin text-primary" />
              ) : (
                <UploadCloud className="size-5 text-muted-foreground" />
              )}
              <span className="text-xs text-muted-foreground">
                {uploading ? "Uploading…" : "Drop an image or click to browse"}
              </span>
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted-foreground/60">
                PNG · JPG · SVG · WebP · max 5MB
              </span>
            </button>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}
