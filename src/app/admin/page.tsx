"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Settings,
  Users,
  FileText,
  HardDrive,
  Activity,
  TrendingUp,
  BarChart3,
  Zap,
  Server,
  Clock,
  Trash2,
  Shield,
} from "lucide-react";
import { formatBytes, formatRelativeTime } from "@/lib/utils";

type AdminData = {
  users: {
    id: number;
    name: string;
    email: string;
    role: string;
    storageUsed: number;
    storageLimit: number;
    createdAt: string;
  }[];
  stats: {
    totalUsers: number;
    totalDocuments: number;
    totalStorage: number;
    totalFileSize: number;
    storageByRole: Record<string, number>;
  };
  activity: {
    id: number;
    userId: number;
    type: string;
    description: string;
    createdAt: string;
  }[];
  activityByType: Record<string, number>;
};

export default function AdminPage() {
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin")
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

  const roleColors: Record<string, string> = {
    student: "bg-blue-100 text-blue-700",
    researcher: "bg-violet-100 text-violet-700",
    professional: "bg-emerald-100 text-emerald-700",
    admin: "bg-amber-100 text-amber-700",
  };

  const maxActivityCount = Math.max(...Object.values(data.activityByType), 1);
  const activityTypes = Object.entries(data.activityByType);

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            <Shield className="h-3.5 w-3.5" />
            Admin Console
          </div>
          <h1 className="text-3xl font-bold text-ink-900">System administration</h1>
          <p className="mt-1 text-ink-600">
            Manage users, storage, and platform analytics.
          </p>
        </div>

        {/* Top stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Users}
            label="Total Users"
            value={data.stats.totalUsers.toString()}
            color="from-blue-500 to-cyan-600"
          />
          <StatCard
            icon={FileText}
            label="Total Documents"
            value={data.stats.totalDocuments.toString()}
            color="from-violet-500 to-purple-600"
          />
          <StatCard
            icon={HardDrive}
            label="Storage"
            value={formatBytes(data.stats.totalFileSize)}
            color="from-emerald-500 to-teal-600"
          />
          <StatCard
            icon={Zap}
            label="API Calls"
            value={data.activity.length.toString()}
            color="from-amber-500 to-orange-600"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Activity chart */}
          <div className="academic-card rounded-2xl p-6 lg:col-span-2">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink-500">
              Activity by Type
            </h2>
            {activityTypes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-ink-200 p-12 text-center text-sm text-ink-500">
                No activity recorded yet
              </div>
            ) : (
              <div className="space-y-3">
                {activityTypes.map(([type, count]) => (
                  <div key={type}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium capitalize text-ink-700">
                        {type}
                      </span>
                      <span className="text-ink-500">{count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(count / maxActivityCount) * 100}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-accent-500 to-accent-600"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Storage by role */}
          <div className="academic-card rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink-500">
              Storage by Role
            </h2>
            <div className="space-y-3">
              {Object.entries(data.stats.storageByRole).length === 0 ? (
                <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-xs text-ink-500">
                  No data
                </div>
              ) : (
                Object.entries(data.stats.storageByRole).map(([role, size]) => {
                  const total = Object.values(data.stats.storageByRole).reduce(
                    (s, v) => s + v,
                    0
                  );
                  const percent = total > 0 ? (size / total) * 100 : 0;
                  return (
                    <div key={role}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                            roleColors[role] || "bg-ink-100 text-ink-700"
                          }`}
                        >
                          {role}
                        </span>
                        <span className="text-ink-500">{formatBytes(size)}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accent-500 to-accent-600"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Users table */}
        <div className="mt-6 academic-card overflow-hidden rounded-2xl">
          <div className="border-b border-ink-100 px-6 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-500">
              Users ({data.users.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-ink-100 bg-ink-50/50 text-xs uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-6 py-3 text-left">User</th>
                  <th className="px-6 py-3 text-left">Role</th>
                  <th className="px-6 py-3 text-left">Storage</th>
                  <th className="px-6 py-3 text-left">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {data.users.map((user) => (
                  <tr key={user.id} className="hover:bg-ink-50/50">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-accent-700 text-xs font-semibold text-white">
                          {user.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-medium text-ink-900">{user.name}</div>
                          <div className="text-xs text-ink-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                          roleColors[user.role] || "bg-ink-100 text-ink-700"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-ink-600">
                      <div className="text-xs">
                        {formatBytes(user.storageUsed)} /{" "}
                        {formatBytes(user.storageLimit)}
                      </div>
                      <div className="mt-1 h-1 w-24 overflow-hidden rounded-full bg-ink-100">
                        <div
                          className="h-full rounded-full bg-accent-500"
                          style={{
                            width: `${Math.min(
                              100,
                              (user.storageUsed / user.storageLimit) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-3 text-xs text-ink-500">
                      {formatRelativeTime(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity log */}
        <div className="mt-6 academic-card rounded-2xl p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink-500">
            Recent Activity Log
          </h2>
          {data.activity.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink-200 p-12 text-center text-sm text-ink-500">
              No activity recorded
            </div>
          ) : (
            <div className="space-y-2">
              {data.activity.slice(0, 20).map((a) => (
                <div
                  key={a.id}
                  className="flex items-start gap-3 rounded-lg p-2.5 transition hover:bg-ink-50"
                >
                  <div className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink-700">{a.description}</p>
                    <p className="mt-0.5 text-[10px] text-ink-500">
                      {formatRelativeTime(a.createdAt)} · User #{a.userId}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-medium capitalize text-ink-600">
                    {a.type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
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
