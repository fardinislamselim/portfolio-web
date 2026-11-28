"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import type { AdminUser, DashboardStats } from "@/types";
import { apiClient } from "@/lib/api-client";
import { cn, getInitials, mediaUrl } from "@/lib/utils";
import { adminNav, findNavItem } from "./admin-nav";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface AdminShellProps {
  user: AdminUser;
  onLogout: () => void;
  children: React.ReactNode;
}

export function AdminShell({ user, onLogout, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);

  const current = findNavItem(pathname);

  const { data: stats } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => apiClient.get<DashboardStats>("/admin/stats"),
    refetchInterval: 120_000,
    staleTime: 60_000,
  });

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300",
          collapsed ? "lg:w-[76px]" : "lg:w-[248px]",
          mobileOpen ? "w-[272px] translate-x-0" : "w-[272px] -translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-sidebar-border px-4">
          <Link href="/admin" className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-violet-500 text-[0.8125rem] font-semibold text-white shadow-sm">
              F
            </span>
            <span className={cn("min-w-0 flex-col", collapsed && "lg:hidden")}>
              <span className="block truncate text-[0.8125rem] font-semibold tracking-tight text-foreground">
                Fardin Studio
              </span>
              <span className="block truncate font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted-foreground">
                Content console
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Admin">
          {adminNav.map((group) => (
            <div key={group.label}>
              <p
                className={cn(
                  "mb-2 px-2.5 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-muted-foreground/70",
                  collapsed && "lg:hidden",
                )}
              >
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  const badge =
                    item.href === "/admin/messages" && stats?.messages.unread
                      ? stats.messages.unread
                      : null;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] transition-colors",
                          active
                            ? "bg-primary/10 font-medium text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          collapsed && "lg:justify-center lg:px-0",
                        )}
                      >
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            active ? "text-primary" : "text-muted-foreground/80 group-hover:text-foreground",
                          )}
                        />
                        <span className={cn("flex-1 truncate", collapsed && "lg:hidden")}>
                          {item.label}
                        </span>
                        {badge ? (
                          <span
                            className={cn(
                              "flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[0.5625rem] font-semibold text-primary-foreground",
                              collapsed && "lg:hidden",
                            )}
                          >
                            {badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <Link
            href="/"
            target="_blank"
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <ExternalLink className="size-4 shrink-0" />
            <span className={cn("flex-1", collapsed && "lg:hidden")}>View live site</span>
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            className={cn(
              "mt-1 hidden w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:flex",
              collapsed && "justify-center px-0",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4 shrink-0" />
            ) : (
              <>
                <PanelLeftClose className="size-4 shrink-0" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      <div
        className={cn(
          "flex min-h-screen flex-col transition-all duration-300",
          collapsed ? "lg:pl-[76px]" : "lg:pl-[248px]",
        )}
      >
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="size-4.5" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted-foreground">
              <span>Admin</span>
              <span className="text-muted-foreground/40">/</span>
              <span className="truncate text-foreground/80">{current?.label ?? "Page"}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden h-8 items-center gap-2 rounded-lg border border-border bg-muted/40 px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted sm:flex"
          >
            <Search className="size-3.5" />
            <span>Quick jump</span>
            <kbd className="ml-2 rounded border border-border bg-card px-1 py-0.5 font-mono text-[0.5625rem]">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle className="hidden sm:flex" />

          <Button variant="ghost" size="iconSm" className="relative" asChild>
            <Link href="/admin/messages" aria-label="Messages">
              <Bell className="size-4" />
              {stats?.messages.unread ? (
                <span className="absolute right-1 top-1 size-1.5 rounded-full bg-primary" />
              ) : null}
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 rounded-lg p-0.5 pr-1 transition-colors hover:bg-muted"
              >
                <Avatar className="size-7">
                  <AvatarImage src={mediaUrl(user.avatarUrl)} alt={user.name} />
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <ChevronDown className="hidden size-3 text-muted-foreground sm:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <span className="block truncate text-sm font-medium text-foreground">{user.name}</span>
                <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
                  {user.email}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/admin/profile")}>
                <User className="size-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/admin/settings")}>
                <Settings className="size-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
                <LogOut className="size-4 text-destructive" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>

      <QuickJump open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

function QuickJump({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const items = React.useMemo(
    () => adminNav.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label }))),
    [],
  );

  const filtered = items.filter((item) =>
    `${item.label} ${item.group}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  React.useEffect(() => {
    if (open) {
      setQuery("");
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm">
      <button type="button" aria-label="Close search" className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="size-4 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && filtered[0]) {
                router.push(filtered[0].href);
                onClose();
              }
            }}
            placeholder="Jump to a page…"
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.5625rem] text-muted-foreground">
            ESC
          </kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">No pages found.</li>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <button
                    type="button"
                    onClick={() => {
                      router.push(item.href);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
                  >
                    <Icon className="size-4 text-muted-foreground" />
                    <span className="flex-1">{item.label}</span>
                    <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted-foreground">
                      {item.group}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
