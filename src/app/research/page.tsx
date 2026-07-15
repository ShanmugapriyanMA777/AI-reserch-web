"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Loader2,
  CheckCircle2,
  FileText,
  Lightbulb,
  BookOpen,
  Target,
  GitBranch,
  Microscope,
  BookMarked,
  Rocket,
  HelpCircle,
  Copy,
  Check,
  Download,
} from "lucide-react";
import { marked } from "marked";

type Document = {
  id: number;
  title: string;
  filename: string;
  fileType: string;
  fileSize: number;
  summary: string | null;
};

const RESEARCH_TYPES = [
  {
    id: "summarize",
    label: "Summarize",
    description: "Generate comprehensive academic summary",
    icon: FileText,
    color: "from-blue-500 to-cyan-600",
  },
  {
    id: "compare",
    label: "Compare",
    description: "Side-by-side comparative analysis",
    icon: GitBranch,
    color: "from-purple-500 to-pink-600",
  },
  {
    id: "literature",
    label: "Literature Review",
    description: "Thematic synthesis of existing research",
    icon: BookOpen,
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: "gaps",
    label: "Research Gaps",
    description: "Identify gaps and opportunities",
    icon: Target,
    color: "from-red-500 to-rose-600",
  },
  {
    id: "methodology",
    label: "Methodology",
    description: "Propose research methods",
    icon: Microscope,
    color: "from-indigo-500 to-violet-600",
  },
  {
    id: "conclusions",
    label: "Conclusions",
    description: "Generate structured conclusions",
    icon: CheckCircle2,
    color: "from-green-500 to-emerald-600",
  },
  {
    id: "future",
    label: "Future Work",
    description: "Outline future research directions",
    icon: Rocket,
    color: "from-orange-500 to-amber-600",
  },
  {
    id: "explain",
    label: "Explain Topic",
    description: "Deep explanation of complex topics",
    icon: Lightbulb,
    color: "from-yellow-500 to-orange-600",
  },
  {
    id: "citations",
    label: "Generate Citations",
    description: "Format citations in academic styles",
    icon: BookMarked,
    color: "from-pink-500 to-rose-600",
  },
];

export default function ResearchPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [researchType, setResearchType] = useState("summarize");
  const [topic, setTopic] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/documents")
      .then((r) => r.json())
      .then((d) => setDocuments(d.documents || []));
  }, []);

  const toggleDoc = (id: number) => {
    setSelectedDocs((s) =>
      s.includes(id) ? s.filter((d) => d !== id) : [...s, id]
    );
  };

  const handleGenerate = async () => {
    if (selectedDocs.length === 0 && !topic) {
      alert("Please select at least one document or enter a topic");
      return;
    }

    setLoading(true);
    setResponse("");
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: researchType,
          documentIds: selectedDocs,
          topic,
          customPrompt,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResponse(data.response);
    } catch (err) {
      setResponse(`Error: ${(err as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([response], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${researchType}-${Date.now()}.md`;
    a.click();
  };

  const currentType = RESEARCH_TYPES.find((t) => t.id === researchType);

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
            <Sparkles className="h-3.5 w-3.5" />
            Research Engine
          </div>
          <h1 className="text-3xl font-bold text-ink-900">
            Deep research, instantly
          </h1>
          <p className="mt-1 text-ink-600">
            Generate summaries, comparisons, literature reviews, methodology, and more.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left panel: Configuration */}
          <div className="lg:col-span-1">
            <div className="academic-card sticky top-20 rounded-2xl p-5">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink-500">
                Research Type
              </h2>
              <div className="space-y-2">
                {RESEARCH_TYPES.map((type) => {
                  const Icon = type.icon;
                  const isActive = researchType === type.id;
                  return (
                    <button
                      key={type.id}
                      onClick={() => setResearchType(type.id)}
                      className={`group flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                        isActive
                          ? "border-accent-300 bg-accent-50/50 shadow-sm"
                          : "border-ink-200 hover:border-ink-300 hover:bg-ink-50"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${
                          type.color
                        } shadow-sm transition group-hover:scale-105 ${
                          isActive ? "" : "opacity-80"
                        }`}
                      >
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-ink-900">
                          {type.label}
                        </div>
                        <div className="line-clamp-1 text-xs text-ink-500">
                          {type.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right panel: Documents + Result */}
          <div className="space-y-6 lg:col-span-2">
            <div className="academic-card rounded-2xl p-5">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-500">
                Topic (optional)
              </h2>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., The impact of AI on higher education"
                className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 placeholder-ink-400 transition focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
              />

              {researchType === "custom" && (
                <div className="mt-3">
                  <label className="mb-2 block text-sm font-medium text-ink-700">
                    Custom prompt
                  </label>
                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    rows={4}
                    placeholder="Write your custom research prompt..."
                    className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 placeholder-ink-400 transition focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
                  />
                </div>
              )}

              <h2 className="mb-3 mt-5 text-sm font-semibold uppercase tracking-wider text-ink-500">
                Select Documents ({selectedDocs.length})
              </h2>
              {documents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
                  No documents uploaded yet. Visit the{" "}
                  <a href="/library" className="text-accent-600 hover:underline">
                    Library
                  </a>{" "}
                  to upload.
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {documents.map((doc) => {
                    const isSelected = selectedDocs.includes(doc.id);
                    return (
                      <button
                        key={doc.id}
                        onClick={() => toggleDoc(doc.id)}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                          isSelected
                            ? "border-accent-300 bg-accent-50/50"
                            : "border-ink-200 hover:border-ink-300"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition ${
                            isSelected
                              ? "border-accent-500 bg-accent-500"
                              : "border-ink-300"
                          }`}
                        >
                          {isSelected && (
                            <Check className="h-2.5 w-2.5 text-white" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="line-clamp-1 text-sm font-medium text-ink-900">
                            {doc.title}
                          </div>
                          <div className="line-clamp-1 text-xs text-ink-500">
                            {doc.fileType} · {doc.filename}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="glow-button mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    {currentType && <currentType.icon className="h-4 w-4" />}
                    Generate {currentType?.label}
                  </>
                )}
              </button>
            </div>

            {response && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="academic-card overflow-hidden rounded-2xl"
              >
                <div className="flex items-center justify-between border-b border-ink-100 bg-gradient-to-r from-ink-50 to-white px-5 py-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
                    {currentType && <currentType.icon className="h-4 w-4 text-accent-600" />}
                    {currentType?.label} Result
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-50"
                    >
                      {copied ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copied ? "Copied" : "Copy"}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-50"
                    >
                      <Download className="h-3 w-3" />
                      Export
                    </button>
                  </div>
                </div>
                <div
                  className="prose-academic max-w-none p-6"
                  dangerouslySetInnerHTML={{ __html: marked.parse(response) as string }}
                />
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
