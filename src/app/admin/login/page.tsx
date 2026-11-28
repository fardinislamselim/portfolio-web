"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { loginFormSchema, type LoginFormValues } from "@/lib/validators";
import { ApiClientError } from "@/lib/api-client";
import { useAuth } from "@/components/admin/auth-provider";
import { ThemeToggle } from "@/components/admin/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user, loading } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  const next = searchParams.get("next") ?? "/admin";

  React.useEffect(() => {
    if (!loading && user) router.replace(next.startsWith("/admin") ? next : "/admin");
  }, [loading, user, next, router]);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values.email, values.password);
      toast.success("Welcome back", { description: "You're signed in to the content console." });
      router.replace(next.startsWith("/admin") ? next : "/admin");
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to sign in. Check the API server and try again.";
      setError("password", { message });
      toast.error("Sign-in failed", { description: message });
    }
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1fr_0.9fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            Back to portfolio
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-violet-500 text-base font-semibold text-white shadow-lg shadow-primary/25">
            F
          </div>

          <h1 className="mt-7 text-2xl font-semibold tracking-tight text-foreground">
            Sign in to your studio
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Manage projects, writing and the rest of your portfolio from one place.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="pl-9"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email")}
                />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <span className="text-[0.6875rem] text-muted-foreground">Contact support to reset</span>
              </div>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="pl-9 pr-9"
                  aria-invalid={Boolean(errors.password)}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Signing in
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-8 rounded-xl border border-border bg-muted/40 p-4">
            <p className="flex items-center gap-2 text-xs font-medium text-foreground">
              <ShieldCheck className="size-3.5 text-primary" />
              Demo credentials
            </p>
            <div className="mt-2.5 grid gap-1 font-mono text-[0.6875rem] text-muted-foreground">
              <p>fardin@example.com</p>
              <p>Admin@12345</p>
            </div>
          </div>
        </div>

        <p className="text-center font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-muted-foreground/60">
          Secured with JWT · HTTP-only cookies · Rate limiting
        </p>
      </div>

      <aside className="relative hidden overflow-hidden border-l border-border bg-ink-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(91,140,255,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(155,107,255,0.16),transparent_55%)]" />
        <div className="absolute inset-0 site-grid opacity-80" />
        <div className="relative flex items-center gap-2">
          <span className="size-1.5 animate-pulse-soft rounded-full bg-mint-400" />
          <span className="font-mono text-[0.5625rem] uppercase tracking-[0.2em] text-mist-400">
            Content console · v1.0
          </span>
        </div>

        <div className="relative">
          <blockquote className="max-w-md font-serif text-[clamp(1.8rem,2.6vw,2.5rem)] italic leading-[1.3] text-mist-100">
            &ldquo;Good tools disappear. What&apos;s left is the work.&rdquo;
          </blockquote>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-mist-400">
            A single place for the projects, notes and details that make up the portfolio — built to
            stay out of the way.
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
          {[
            { label: "Projects", value: "6" },
            { label: "Articles", value: "4" },
            { label: "Services", value: "5" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-serif text-2xl italic text-mist-100">{stat.value}</p>
              <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-mist-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
