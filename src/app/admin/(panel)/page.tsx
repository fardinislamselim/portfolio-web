"use client";

import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  FileText,
  FolderKanban,
  Mail,
  Plus,
  TrendingUp,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { DashboardStats } from "@/types";
import { apiClient } from "@/lib/api-client";
import { useAuth } from "@/components/admin/auth-provider";
import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { relativeTime, truncate } from "@/lib/utils";

const chartColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => apiClient.get<DashboardStats>("/admin/stats"),
  });

  const firstName = user?.name?.split(" ").slice(0, 2).join(" ") ?? "there";

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${firstName}`}
        description="A snapshot of your portfolio — content status, reader activity and the messages waiting for a reply."
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/messages">
                <Mail className="size-3.5" />
                Inbox
                {data?.messages.unread ? (
                  <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[0.5625rem] font-semibold text-primary-foreground">
                    {data.messages.unread}
                  </span>
                ) : null}
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/admin/projects/new">
                <Plus className="size-3.5" />
                New project
              </Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          Could not load dashboard data. Confirm the API is running and you are signed in.
        </div>
      ) : isLoading || !data ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Projects"
              value={data.projects.total}
              hint={`${data.projects.published} published · ${data.projects.drafts} drafts`}
              icon={<FolderKanban />}
              trend={{ value: `${data.projects.featured} featured`, direction: "neutral" }}
            />
            <StatCard
              label="Articles"
              value={data.blogs.total}
              hint={`${data.blogs.published} published · ${data.blogs.drafts} drafts`}
              icon={<FileText />}
            />
            <StatCard
              label="Unread messages"
              value={data.messages.unread}
              hint={`${data.messages.total} total received`}
              icon={<Mail />}
            />
            <StatCard
              label="Article views"
              value={data.views.toLocaleString()}
              hint="Across all published posts"
              icon={<Eye />}
              trend={{ value: "All time", direction: "up" }}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle>Reader activity</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Article views over the last six months
                  </p>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[0.625rem] font-medium text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="size-3" />
                  {data.views.toLocaleString()} total
                </span>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.viewsByMonth} margin={{ left: -18, right: 8, top: 8 }}>
                      <defs>
                        <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        width={44}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: 10,
                          fontSize: 12,
                          color: "var(--foreground)",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="views"
                        stroke="var(--chart-1)"
                        strokeWidth={2}
                        fill="url(#viewsFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Projects by discipline</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">Where the work sits</p>
              </CardHeader>
              <CardContent>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.projectsByCategory}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {data.projectsByCategory.map((entry, index) => (
                          <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: 10,
                          fontSize: 12,
                          color: "var(--foreground)",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="mt-2 space-y-2">
                  {data.projectsByCategory.slice(0, 5).map((entry, index) => (
                    <li key={entry.name} className="flex items-center justify-between gap-3 text-xs">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ background: chartColors[index % chartColors.length] }}
                        />
                        <span className="truncate text-muted-foreground">{entry.name}</span>
                      </span>
                      <span className="font-medium text-foreground">{entry.value}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-3">
                <CardTitle>Recent messages</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/admin/messages">
                    View all <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-0">
                {data.recentMessages.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No messages yet. The contact form will fill this up.
                  </p>
                ) : (
                  <ul className="divide-y divide-border">
                    {data.recentMessages.map((message) => (
                      <li key={message.id}>
                        <Link
                          href="/admin/messages"
                          className="group flex items-start gap-3 py-3.5 transition-colors first:pt-0 last:pb-0"
                        >
                          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-[0.625rem] font-semibold text-muted-foreground">
                            {message.name.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-[0.8125rem] font-medium text-foreground">
                                {message.name}
                              </p>
                              <span className="shrink-0 text-[0.625rem] text-muted-foreground">
                                {relativeTime(message.createdAt)}
                              </span>
                            </div>
                            <p className="truncate text-xs text-muted-foreground">{message.subject}</p>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground/80">
                              {truncate(message.message, 90)}
                            </p>
                          </div>
                          {message.status === "UNREAD" && (
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Messages by month</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">Inbox volume, last six months</p>
              </CardHeader>
              <CardContent>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.messagesByMonth} margin={{ left: -22, right: 4, top: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        width={40}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: 10,
                          fontSize: 12,
                          color: "var(--foreground)",
                        }}
                        cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                      />
                      <Bar dataKey="count" fill="var(--chart-2)" radius={[5, 5, 0, 0]} maxBarSize={28} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-3">
                <CardTitle>Recently updated projects</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/admin/projects">
                    Manage <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-0">
                {data.recentProjects.length === 0 ? (
                  <p className="py-6 text-sm text-muted-foreground">No projects yet.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {data.recentProjects.map((project) => (
                      <li key={project.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/admin/projects/${project.id}`}
                            className="block truncate text-[0.8125rem] font-medium text-foreground hover:text-primary"
                          >
                            {project.title}
                          </Link>
                          <p className="text-[0.625rem] text-muted-foreground">
                            Updated {relativeTime(project.updatedAt)}
                          </p>
                        </div>
                        <StatusBadge status={project.status} />
                        <ArrowUpRight className="size-3.5 text-muted-foreground" />
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-center justify-between gap-3">
                <CardTitle>Recent writing</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/admin/blog">
                    Manage <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-0">
                {data.recentBlogs.length === 0 ? (
                  <p className="py-6 text-sm text-muted-foreground">No articles yet.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {data.recentBlogs.map((post) => (
                      <li key={post.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/admin/blog/${post.id}`}
                            className="block truncate text-[0.8125rem] font-medium text-foreground hover:text-primary"
                          >
                            {post.title}
                          </Link>
                          <p className="text-[0.625rem] text-muted-foreground">
                            Updated {relativeTime(post.updatedAt)}
                          </p>
                        </div>
                        <StatusBadge status={post.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}
