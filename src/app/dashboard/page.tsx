"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  HardDrive,
  TrendingUp,
  Activity,
  Upload,
  Sparkles,
  BookOpen,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";
import { formatBytes, formatRelativeTime } from "@/lib/utils";

type DashboardData = {
  stats: {
    documents: number;
    conversations: number;
    storageUsed: number;
    storageLimit: number;
    totalSize: number;
    fileTypeStats: Record<string, number>;
  };
  documents: {
    id: number;
    title: string;
    filename: string;
    fileType: string;
    fileSize: number;
    uploadedAt: string;
  }[];
  conversations: {
    id: number;
    title: string;
    updatedAt: string;
  }[];
  activity: {
    id: number;
    type: string;
    description: string;
    createdAt: string;
  }[];
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-ink-300 border-t-accent-500" />
      </div>
    );
  }

  if (!data) return null;

  const storagePercent = Math.min(
    100,
    (data.stats.storageUsed / data.stats.storageLimit) * 100
  );

  const fileTypeEntries = Object.entries(data.stats.fileTypeStats || {});
  const maxFileTypeCount = Math.max(...fileTypeEntries.map(([, v]) => v), 1);

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
            <LayoutDashboard className="h-3.5 w-3.5" />
            Dashboard
          </div>
          <h1 className="text-3xl font-bold text-ink-900">
            Welcome back, {data.user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-ink-600">
            Your research activity at a glance.
          </p>
        </div>

        {/* Top stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={FileText}
            label="Total Documents"
            value={data.stats.documents.toString()}
            trend="+12% this month"
            color="from-blue-500 to-cyan-600"
          />
          <StatCard
            icon={MessageSquare}
            label="Conversations"
            value={data.stats.conversations.toString()}
            trend="Active threads"
            color="from-violet-500 to-purple-600"
          />
          <StatCard
            icon={HardDrive}
            label="Storage Used"
            value={formatBytes(data.stats.totalSize)}
            trend={`${storagePercent.toFixed(1)}% of limit`}
            color="from-emerald-500 to-teal-600"
          />
          <StatCard
            icon={Sparkles}
            label="AI Queries"
            value={data.activity.filter((a) => a.type === "research").length.toString()}
            trend="This period"
            color="from-amber-500 to-orange-600"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Storage */}
          <div className="academic-card rounded-2xl p-6 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-500">
                  Storage
                </h2>
                <p className="text-2xl font-bold text-ink-900">
                  {formatBytes(data.stats.storageUsed)}{" "}
                  <span className="text-sm font-normal text-ink-500">
                    of {formatBytes(data.stats.storageLimit)}
                  </span>
                </p>
              </div>
              <HardDrive className="h-8 w-8 text-ink-300" />
            </div>
            <div className="mb-6 h-3 overflow-hidden rounded-full bg-ink-100">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${storagePercent}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-accent-500 to-accent-600"
              />
            </div>

            {fileTypeEntries.length > 0 && (
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
                  File Type Distribution
                </h3>
                <div className="space-y-2">
                  {fileTypeEntries.map(([type, count], idx) => (
                    <div key={type}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-ink-700">{type}</span>
                        <span className="text-ink-500">{count}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(count / maxFileTypeCount) * 100}%`,
                            background: `linear-gradient(90deg, ${
                              ["#8344ff", "#d4a849", "#10b981", "#3b82f6", "#ef4444", "#f59e0b"][
                                idx % 6
                              ]
                            }, ${
                              ["#6414e0", "#b88a2d", "#059669", "#2563eb", "#dc2626", "#d97706"][
                                idx % 6
                              ]
                            })`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="academic-card rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink-500">
              Recent Activity
            </h2>
            <div className="space-y-3">
              {data.activity.length === 0 ? (
                <p className="text-sm text-ink-500">No activity yet</p>
              ) : (
                data.activity.slice(0, 8).map((a) => (
                  <div key={a.id} className="flex items-start gap-2.5">
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        a.type === "upload"
                          ? "bg-blue-100 text-blue-600"
                          : a.type === "research"
                          ? "bg-violet-100 text-violet-600"
                          : a.type === "delete"
                          ? "bg-red-100 text-red-600"
                          : "bg-ink-100 text-ink-600"
                      }`}
                    >
                      {a.type === "upload" ? (
                        <Upload className="h-3.5 w-3.5" />
                      ) : a.type === "research" ? (
                        <Sparkles className="h-3.5 w-3.5" />
                      ) : (
                        <Activity className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs text-ink-700">
                        {a.description}
                      </p>
                      <p className="mt-0.5 text-[10px] text-ink-500">
                        {formatRelativeTime(a.createdAt)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Recent Documents */}
          <div className="academic-card rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink-500">
              Recent Documents
            </h2>
            {data.documents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
                No documents yet
              </div>
            ) : (
              <div className="space-y-2">
                {data.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-ink-50"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-50">
                      <FileText className="h-4 w-4 text-accent-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink-900">
                        {doc.title}
                      </div>
                      <div className="text-[10px] text-ink-500">
                        {formatBytes(doc.fileSize)} · {formatRelativeTime(doc.uploadedAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Conversations */}
          <div className="academic-card rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink-500">
              Recent Conversations
            </h2>
            {data.conversations.length === 0 ? (
              <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
                No conversations yet
              </div>
            ) : (
              <div className="space-y-2">
                {data.conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-ink-50"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50">
                      <MessageSquare className="h-4 w-4 text-violet-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink-900">
                        {conv.title}
                      </div>
                      <div className="text-[10px] text-ink-500">
                        {formatRelativeTime(conv.updatedAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  trend?: string;
  color: string;
}) {
  return (
    <div className="academic-card rounded-2xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            {label}
          </div>
          <div className="mt-1.5 text-2xl font-bold text-ink-900">{value}</div>
          {trend && (
            <div className="mt-1 flex items-center gap-1 text-[10px] font-medium text-emerald-600">
              <TrendingUp className="h-3 w-3" />
              {trend}
            </div>
          )}
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${color} shadow-md`}
        >
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
    </div>
  );
}
