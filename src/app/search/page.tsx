"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Loader2,
  FileText,
  Sparkles,
  Filter,
  X,
  Calendar,
  Quote,
} from "lucide-react";
import { formatBytes, formatRelativeTime, truncate } from "@/lib/utils";
import { marked } from "marked";

type Result = {
  documentId: number;
  score: number;
  snippet: string;
  document: {
    id: number;
    title: string;
    filename: string;
    fileType: string;
    fileSize: number;
    summary: string | null;
    uploadedAt: string;
  };
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"semantic" | "keyword">("semantic");
  const [fileType, setFileType] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setHasSearched(true);
    setAiSummary(null);

    try {
      const params = new URLSearchParams({
        q: query,
        type,
      });
      if (fileType) params.append("fileType", fileType);
      if (dateFrom) params.append("dateFrom", dateFrom);
      if (dateTo) params.append("dateTo", dateTo);

      const res = await fetch(`/api/search?${params}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateSummary = async () => {
    if (results.length === 0) return;
    setAiLoading(true);
    // Use the research engine for an aggregated answer
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "custom",
          topic: `Based on the following documents, provide a comprehensive answer to the query: "${query}". Synthesize key findings, common themes, and relevant insights.`,
          documentIds: results.map((r) => r.documentId),
          customPrompt:
            "You are an expert research analyst. Synthesize information from multiple sources to provide a comprehensive, well-structured answer to the user's query. Use markdown formatting with clear sections.",
        }),
      });
      const data = await res.json();
      setAiSummary(data.response || "Could not generate summary.");
    } catch (err) {
      setAiSummary("Failed to generate summary.");
    } finally {
      setAiLoading(false);
    }
  };

  const clearFilters = () => {
    setFileType("");
    setDateFrom("");
    setDateTo("");
  };

  const hasFilters = fileType || dateFrom || dateTo;

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
            <Search className="h-3.5 w-3.5" />
            Semantic Search
          </div>
          <h1 className="text-3xl font-bold text-ink-900">Find anything</h1>
          <p className="mt-1 text-ink-600">
            Search across all your documents with AI understanding.
          </p>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What are you looking for?"
              className="w-full rounded-2xl border border-ink-200 bg-white py-4 pl-12 pr-32 text-base text-ink-900 placeholder-ink-400 shadow-sm transition focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-2 rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Search
            </button>
          </div>
        </form>

        {/* Type and Filters */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-ink-200 bg-white p-1">
            <button
              onClick={() => setType("semantic")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                type === "semantic"
                  ? "bg-accent-500 text-white shadow-sm"
                  : "text-ink-600 hover:bg-ink-50"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              Semantic
            </button>
            <button
              onClick={() => setType("keyword")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                type === "keyword"
                  ? "bg-accent-500 text-white shadow-sm"
                  : "text-ink-600 hover:bg-ink-50"
              }`}
            >
              <Quote className="h-3 w-3" />
              Keyword
            </button>
          </div>

          <div className="flex flex-1 flex-wrap items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-700 focus:border-accent-500 focus:outline-none"
              placeholder="From"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-700 focus:border-accent-500 focus:outline-none"
              placeholder="To"
            />
            <select
              value={fileType}
              onChange={(e) => setFileType(e.target.value)}
              className="rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-700 focus:border-accent-500 focus:outline-none"
            >
              <option value="">All types</option>
              <option value="PDF Document">PDF</option>
              <option value="Word Document">Word</option>
              <option value="PowerPoint">PowerPoint</option>
              <option value="Excel Spreadsheet">Excel</option>
              <option value="CSV File">CSV</option>
              <option value="Text File">Text</option>
            </select>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-ink-500 hover:bg-ink-100"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {hasSearched && !loading && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-ink-200 bg-white p-4">
            <div className="text-sm text-ink-600">
              <strong className="text-ink-900">{results.length}</strong>{" "}
              {results.length === 1 ? "result" : "results"} for{" "}
              <span className="font-semibold text-ink-900">"{query}"</span>
            </div>
            {results.length > 0 && (
              <button
                onClick={generateSummary}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-accent-600 disabled:opacity-50"
              >
                {aiLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                AI Synthesis
              </button>
            )}
          </div>
        )}

        {aiSummary && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 academic-card overflow-hidden rounded-2xl"
          >
            <div className="flex items-center gap-2 border-b border-ink-100 bg-gradient-to-r from-accent-50 to-accent-100/30 px-5 py-3">
              <Sparkles className="h-4 w-4 text-accent-600" />
              <span className="text-sm font-semibold text-accent-900">
                AI Synthesis
              </span>
            </div>
            <div
              className="prose-academic p-5"
              dangerouslySetInnerHTML={{ __html: marked.parse(aiSummary) as string }}
            />
          </motion.div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-ink-400" />
          </div>
        ) : results.length === 0 && hasSearched ? (
          <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center">
            <Search className="mx-auto h-10 w-10 text-ink-300" />
            <p className="mt-3 text-sm text-ink-500">
              No results found. Try different keywords or upload more documents.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((result, idx) => (
              <motion.div
                key={result.documentId}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="academic-card rounded-2xl p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent-100 to-accent-200">
                    <FileText className="h-5 w-5 text-accent-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-ink-900">
                        {result.document.title}
                      </h3>
                      <div className="flex shrink-0 items-center gap-1.5 text-xs text-ink-500">
                        <span className="rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-semibold text-accent-700">
                          {Math.round(result.score * 10) / 10}
                        </span>
                        <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-medium">
                          {result.document.fileType}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-ink-500">
                      {result.document.filename} ·{" "}
                      {formatBytes(result.document.fileSize)} ·{" "}
                      {formatRelativeTime(result.document.uploadedAt)}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-600">
                      {truncate(result.snippet, 250)}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
