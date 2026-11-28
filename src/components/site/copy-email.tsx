"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      toast.success("Email copied to clipboard");
    } catch {
      toast.error("Could not copy email", { description: email });
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="group inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-foreground transition-colors hover:border-foreground/25"
    >
      <span className="font-mono text-[0.8125rem]">{email}</span>
      {copied ? (
        <Check className="size-3.5 text-emerald-500" />
      ) : (
        <Copy className="size-3.5 text-muted-foreground transition-colors group-hover:text-foreground" />
      )}
      <span className="sr-only">{copied ? "Email copied" : "Copy email address"}</span>
    </button>
  );
}
