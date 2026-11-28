"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { contactFormSchema, type ContactFormValues } from "@/lib/validators";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const fieldClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-foreground/40 focus:ring-2 focus:ring-ring/15";

export function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "Portfolio enquiry",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await apiClient.post("/messages", values);
      toast.success("Message sent", {
        description: "Thanks for reaching out — I usually reply within one business day.",
      });
      reset();
    } catch (error) {
      if (error instanceof ApiClientError && error.errors.length > 0) {
        for (const fieldError of error.errors) {
          const field = fieldError.path as keyof ContactFormValues;
          if (field in values) setError(field, { message: fieldError.message });
        }
      }
      toast.error("Could not send message", {
        description:
          error instanceof ApiClientError
            ? error.message
            : "Something went wrong. Please try again or email me directly.",
      });
    }
  };

  if (isSubmitSuccessful && !errors.message) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <CheckCircle2 className="size-7 text-emerald-500" />
        <h3 className="mt-4 text-sm font-medium text-foreground">Message received</h3>
        <p className="mt-2 max-w-xs text-[0.8125rem] leading-relaxed text-muted-foreground">
          Thanks for writing. I read every message personally and will get back to you within one
          business day.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-5 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" error={errors.name?.message}>
          <input
            {...register("name")}
            type="text"
            autoComplete="name"
            placeholder="Ada Lovelace"
            className={cn(fieldClass, errors.name && "border-red-500/60")}
          />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input
            {...register("email")}
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className={cn(fieldClass, errors.email && "border-red-500/60")}
          />
        </Field>
      </div>

      <Field label="Message" error={errors.message?.message}>
        <textarea
          {...register("message")}
          rows={5}
          placeholder="What are you building, and where are you stuck?"
          className={cn(fieldClass, "min-h-32 resize-y", errors.message && "border-red-500/60")}
        />
      </Field>

      <input {...register("subject")} type="hidden" />
      <input
        {...register("website")}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="pointer-events-none absolute left-[-9999px] size-0 opacity-0"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
          Your details stay private. No lists, no noise.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="group inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-3.5 animate-spin" /> Sending
            </>
          ) : (
            <>
              Send message
              <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted-foreground">
        {label}
        {error && <span className="text-red-500">{error}</span>}
      </span>
      {children}
    </label>
  );
}
