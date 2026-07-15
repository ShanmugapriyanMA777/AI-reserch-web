"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Copy,
  Check,
  Download,
  Sparkles,
  CheckCircle2,
  Quote,
} from "lucide-react";
import { marked } from "marked";

type Document = {
  id: number;
  title: string;
  filename: string;
  authors?: string | null;
  year?: number | null;
};

const FORMATS = [
  { id: "APA", label: "APA", desc: "American Psychological Association" },
  { id: "IEEE", label: "IEEE", desc: "Institute of Electrical & Electronics Engineers" },
  { id: "MLA", label: "MLA", desc: "Modern Language Association" },
  { id: "Chicago", label: "Chicago", desc: "Chicago Manual of Style" },
  { id: "Harvard", label: "Harvard", desc: "Harvard Referencing" },
] as const;

export default function CitationsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [format, setFormat] = useState<"APA" | "IEEE" | "MLA" | "Chicago" | "Harvard">("APA");
  const [references, setReferences] = useState("");
  const [citations, setCitations] = useState<{ id: number; title: string; citation: string }[]>([]);
  const [loading, setLoading] = useState(false);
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

  const generate = async () => {
    if (selectedDocs.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/citations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentIds: selectedDocs, format }),
      });
      const data = await res.json();
      setReferences(data.references || "");
      setCitations(data.citations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDocs.length > 0) {
      generate();
    }
  }, [format]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadBib = () => {
    const blob = new Blob([references], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `references-${format.toLowerCase()}.bib`;
    a.click();
  };

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
            <Quote className="h-3.5 w-3.5" />
            Citation Generator
          </div>
          <h1 className="text-3xl font-bold text-ink-900">
            Reference & bibliography generator
          </h1>
          <p className="mt-1 text-ink-600">
            Automatic citations in all major academic formats.
          </p>
        </div>

        {/* Format selector */}
        <div className="mb-6 grid gap-3 sm:grid-cols-5">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFormat(f.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                format === f.id
                  ? "border-accent-500 bg-accent-50/50 shadow-md"
                  : "border-ink-200 bg-white hover:border-ink-300"
              }`}
            >
              <div className="text-sm font-bold text-ink-900">{f.label}</div>
              <div className="mt-0.5 text-[10px] leading-tight text-ink-500">
                {f.desc}
              </div>
              {format === f.id && (
                <CheckCircle2 className="mt-2 h-4 w-4 text-accent-600" />
              )}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Document selection */}
          <div className="lg:col-span-2">
            <div className="academic-card rounded-2xl p-5">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-500">
                Select Sources ({selectedDocs.length})
              </h2>
              {documents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
                  No documents. Upload in{" "}
                  <a href="/library" className="text-accent-600 hover:underline">
                    Library
                  </a>
                </div>
              ) : (
                <div className="max-h-96 space-y-2 overflow-y-auto">
                  {documents.map((doc) => {
                    const isSelected = selectedDocs.includes(doc.id);
                    return (
                      <button
                        key={doc.id}
                        onClick={() => toggleDoc(doc.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                          isSelected
                            ? "border-accent-300 bg-accent-50/50"
                            : "border-ink-200 hover:border-ink-300"
                        }`}
                      >
                        <div
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition ${
                            isSelected
                              ? "border-accent-500 bg-accent-500"
                              : "border-ink-300"
                          }`}
                        >
                          {isSelected && (
                            <Check className="h-2.5 w-2.5 text-white" />
                          )}
                        </div>
                        <FileText className="h-4 w-4 shrink-0 text-accent-600" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-ink-900">
                            {doc.title}
                          </div>
                          <div className="truncate text-[10px] text-ink-500">
                            {doc.filename}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                onClick={generate}
                disabled={loading || selectedDocs.length === 0}
                className="glow-button mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:opacity-50"
              >
                {loading ? (
                  <Sparkles className="h-4 w-4 animate-pulse" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate Citations
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-4 lg:col-span-3">
            {references ? (
              <>
                <div className="academic-card overflow-hidden rounded-2xl">
                  <div className="flex items-center justify-between border-b border-ink-100 bg-gradient-to-r from-ink-50 to-white px-5 py-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
                      <Quote className="h-4 w-4 text-accent-600" />
                      Bibliography ({format})
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopy(references)}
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
                        onClick={downloadBib}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-50"
                      >
                        <Download className="h-3 w-3" />
                        Export
                      </button>
                    </div>
                  </div>
                  <div
                    className="prose-academic p-5"
                    dangerouslySetInnerHTML={{
                      __html: marked.parse(references) as string,
                    }}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {citations.map((cite) => (
                    <motion.div
                      key={cite.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="academic-card rounded-xl p-4"
                    >
                      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                        {cite.title}
                      </div>
                      <p className="font-mono text-xs leading-relaxed text-ink-700">
                        {cite.citation}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center">
                <Quote className="mx-auto h-10 w-10 text-ink-300" />
                <p className="mt-3 text-sm text-ink-500">
                  Select documents to generate citations
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
