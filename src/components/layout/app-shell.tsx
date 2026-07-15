"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Brain,
  FileText,
  MessageSquare,
  Network,
  Search,
  PenTool,
  LayoutDashboard,
  Settings,
  Library,
  Sparkles,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "Home", icon: Brain },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/library", label: "Library", icon: Library },
  { href: "/research", label: "Research Engine", icon: Sparkles },
  { href: "/chat", label: "Research Chat", icon: MessageSquare },
  { href: "/knowledge-graph", label: "Knowledge Graph", icon: Network },
  { href: "/search", label: "Search", icon: Search },
  { href: "/writing", label: "Writing Assistant", icon: PenTool },
  { href: "/citations", label: "Citations", icon: FileText },
  { href: "/admin", label: "Admin", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-ink-200/60 bg-white/80 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((s) => !s)}
              className="rounded-lg p-2 text-ink-600 hover:bg-ink-100 lg:hidden"
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 shadow-lg shadow-accent-500/20">
                <Brain className="h-5 w-5 text-white" />
                <div className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-gold-400 ring-2 ring-white" />
              </div>
              <div>
                <div className="text-base font-bold leading-none text-ink-900">
                  ScholarMind
                </div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-ink-500">
                  AI Research Assistant
                </div>
              </div>
            </Link>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <div className="flex items-center gap-2 rounded-full bg-ink-100 px-3 py-1.5 text-xs text-ink-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>All systems operational</span>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-accent-700 text-sm font-semibold text-white">
              DR
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-16 left-0 z-20 w-64 transform border-r border-ink-200/60 bg-white transition-transform duration-300 ease-in-out lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <nav className="flex h-full flex-col gap-1 overflow-y-auto p-4">
            <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
              Workspace
            </div>
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                    isActive
                      ? "bg-gradient-to-r from-accent-50 to-accent-100/50 text-accent-700 shadow-sm"
                      : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 transition-transform group-hover:scale-110",
                      isActive ? "text-accent-600" : "text-ink-500"
                    )}
                  />
                  {item.label}
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent-500" />
                  )}
                </Link>
              );
            })}

            <div className="mt-auto rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 p-4 text-white shadow-lg shadow-accent-500/20">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" />
                Upgrade Pro
              </div>
              <p className="text-xs leading-relaxed text-accent-100">
                Unlock unlimited documents, premium models, and advanced analytics.
              </p>
              <button
                type="button"
                className="mt-3 w-full rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur transition hover:bg-white/25"
              >
                Learn more
              </button>
            </div>
          </nav>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-10 bg-ink-900/30 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
