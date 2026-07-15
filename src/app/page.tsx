"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Brain,
  Sparkles,
  FileText,
  MessageSquare,
  Network,
  Search,
  PenTool,
  Library,
  ArrowRight,
  CheckCircle2,
  Zap,
  GraduationCap,
  Microscope,
  Briefcase,
} from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "Research Engine",
    description:
      "Generate summaries, literature reviews, methodology, and research gaps with deep AI analysis.",
    href: "/research",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: MessageSquare,
    title: "Research Chat",
    description:
      "Have intelligent conversations with your documents. Cross-reference, remember, and synthesize.",
    href: "/chat",
    color: "from-blue-500 to-cyan-600",
  },
  {
    icon: Network,
    title: "Knowledge Graph",
    description:
      "Visualize relationships between concepts across your entire research library.",
    href: "/knowledge-graph",
    color: "from-pink-500 to-rose-600",
  },
  {
    icon: Search,
    title: "Semantic Search",
    description:
      "Find what you mean, not just what you type. AI-powered search across all your documents.",
    href: "/search",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: PenTool,
    title: "Writing Assistant",
    description:
      "Generate complete research papers, theses, abstracts, and structured reports.",
    href: "/writing",
    color: "from-amber-500 to-orange-600",
  },
  {
    icon: FileText,
    title: "Citation Generator",
    description:
      "Auto-generate references in APA, IEEE, MLA, Chicago, and Harvard formats.",
    href: "/citations",
    color: "from-red-500 to-pink-600",
  },
];

const audiences = [
  {
    icon: GraduationCap,
    title: "Students",
    description: "Ace your papers, theses, and research projects with AI assistance.",
  },
  {
    icon: Microscope,
    title: "Researchers",
    description:
      "Accelerate literature reviews, identify gaps, and structure publications.",
  },
  {
    icon: Briefcase,
    title: "Professionals",
    description:
      "Generate reports, market analysis, and white papers in minutes, not days.",
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-accent-300/30 blur-3xl" />
        <div className="absolute -right-40 top-40 h-96 w-96 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-300/10 blur-3xl" />
      </div>

      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white/80 px-4 py-1.5 text-xs font-medium text-ink-600 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Powered by OpenRouter · Multi-model AI
            </div>

            <h1 className="text-balance text-5xl font-bold leading-[1.1] tracking-tight text-ink-900 sm:text-6xl lg:text-7xl">
              Your AI partner for
              <br />
              <span className="gradient-text animate-gradient">deep research</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-ink-600">
              ScholarMind unifies document analysis, knowledge graphs, citation
              generation, and AI writing into one beautiful platform. Built for
              students, researchers, and professionals who demand rigor.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/library"
                className="glow-button group inline-flex items-center gap-2 rounded-xl bg-ink-900 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-ink-900/20 transition hover:bg-ink-800"
              >
                <Library className="h-4 w-4" />
                Upload documents
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
              <Link
                href="/research"
                className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-6 py-3 text-sm font-semibold text-ink-700 transition hover:border-ink-300 hover:bg-ink-50"
              >
                <Sparkles className="h-4 w-4 text-accent-600" />
                Try research engine
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-500">
              {[
                "No credit card required",
                "10+ file formats",
                "5 citation styles",
                "Real-time AI",
              ].map((item) => (
                <div key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  {item}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Stats banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4"
          >
            {[
              { value: "10+", label: "File formats" },
              { value: "5", label: "Citation styles" },
              { value: "∞", label: "Conversations" },
              { value: "24/7", label: "AI availability" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-ink-200/60 bg-white/60 p-5 text-center backdrop-blur"
              >
                <div className="text-3xl font-bold text-ink-900">{stat.value}</div>
                <div className="mt-1 text-xs font-medium uppercase tracking-wider text-ink-500">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-ink-900 sm:text-4xl">
              Everything you need for{" "}
              <span className="gradient-text">serious research</span>
            </h2>
            <p className="mt-3 text-ink-600">
              Six powerful modules, one cohesive workflow.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                >
                  <Link
                    href={feature.href}
                    className="academic-card group block h-full rounded-2xl p-6"
                  >
                    <div
                      className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} shadow-lg`}
                    >
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-ink-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-600">
                      {feature.description}
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent-600">
                      Explore
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Audiences */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-3xl border border-ink-200/60 bg-gradient-to-br from-ink-50 via-white to-accent-50/30 p-8 sm:p-12">
            <div className="mb-8 text-center">
              <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-600">
                <Zap className="h-3.5 w-3.5" />
                Built for everyone
              </div>
              <h2 className="text-3xl font-bold text-ink-900">
                From classroom to cutting-edge lab
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {audiences.map((audience) => {
                const Icon = audience.icon;
                return (
                  <div key={audience.title} className="text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-lg">
                      <Icon className="h-6 w-6 text-accent-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-ink-900">
                      {audience.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-ink-600">
                      {audience.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
