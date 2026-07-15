"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  File as FileIcon,
  Search,
  Filter,
  Calendar,
  HardDrive,
  Download,
  Eye,
  BookOpen,
} from "lucide-react";
import { formatBytes, formatRelativeTime, truncate } from "@/lib/utils";

type Document = {
  id: number;
  title: string;
  filename: string;
  fileType: string;
  fileSize: number;
  content: string;
  summary: string | null;
  keywords: string | null;
  uploadedAt: string;
};

const ACCEPTED_TYPES = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
  ".csv",
  ".txt",
  ".md",
];

export default function LibraryPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/documents");
      const data = await res.json();
      setDocuments(data.documents || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleUpload = async (files: FileList | File[]) => {
    setUploading(true);
    setUploadStatus({ type: null, message: "" });

    for (const file of Array.from(files)) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Upload failed");
        }
        setUploadStatus({
          type: "success",
          message: `Successfully uploaded ${file.name}`,
        });
      } catch (err) {
        setUploadStatus({
          type: "error",
          message: `Failed: ${file.name} - ${(err as Error).message}`,
        });
      }
    }

    setUploading(false);
    await loadDocuments();
    setTimeout(() => setUploadStatus({ type: null, message: "" }), 5000);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this document?")) return;
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    await loadDocuments();
    if (selectedDoc?.id === id) setSelectedDoc(null);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files);
    }
  };

  const filteredDocs = documents.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.filename.toLowerCase().includes(search.toLowerCase()) ||
      (d.keywords?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchesFilter = filter === "all" || d.fileType === filter;
    return matchesSearch && matchesFilter;
  });

  const fileTypes = Array.from(new Set(documents.map((d) => d.fileType)));
  const totalSize = documents.reduce((s, d) => s + d.fileSize, 0);

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-ink-900">Document Library</h1>
          <p className="mt-1 text-ink-600">
            Upload, organize, and manage your research materials.
          </p>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-4">
          <StatCard
            icon={BookOpen}
            label="Total Documents"
            value={documents.length}
            color="from-violet-500 to-purple-600"
          />
          <StatCard
            icon={HardDrive}
            label="Storage Used"
            value={formatBytes(totalSize)}
            color="from-blue-500 to-cyan-600"
          />
          <StatCard
            icon={FileIcon}
            label="File Types"
            value={fileTypes.length}
            color="from-emerald-500 to-teal-600"
          />
          <StatCard
            icon={Calendar}
            label="This Month"
            value={
              documents.filter(
                (d) =>
                  new Date(d.uploadedAt).getMonth() ===
                  new Date().getMonth()
              ).length
            }
            color="from-amber-500 to-orange-600"
          />
        </div>

        {/* Upload area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative mb-6 overflow-hidden rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
            dragActive
              ? "border-accent-500 bg-accent-50/50"
              : "border-ink-200 bg-white"
          }`}
        >
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute left-1/2 top-0 h-32 w-32 -translate-x-1/2 rounded-full bg-accent-200/30 blur-2xl" />
          </div>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-500 to-accent-700 shadow-lg shadow-accent-500/30">
            {uploading ? (
              <Loader2 className="h-7 w-7 animate-spin text-white" />
            ) : (
              <Upload className="h-7 w-7 text-white" />
            )}
          </div>
          <h3 className="mt-4 text-lg font-semibold text-ink-900">
            {uploading ? "Uploading documents..." : "Drop files to upload"}
          </h3>
          <p className="mt-1 text-sm text-ink-500">
            or click to browse · PDF, Word, PowerPoint, Excel, CSV, TXT
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPTED_TYPES.join(",")}
            onChange={(e) => e.target.files && handleUpload(e.target.files)}
            className="absolute inset-0 cursor-pointer opacity-0"
            disabled={uploading}
          />
        </motion.div>

        <AnimatePresence>
          {uploadStatus.type && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`mb-4 flex items-center gap-2 rounded-xl border p-3 text-sm ${
                uploadStatus.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {uploadStatus.type === "success" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              {uploadStatus.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search and filter */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder-ink-400 transition focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="appearance-none rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-10 text-sm text-ink-900 transition focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
            >
              <option value="all">All types</option>
              {fileTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Documents grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-ink-400" />
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center">
            <FileText className="mx-auto h-10 w-10 text-ink-300" />
            <p className="mt-3 text-sm text-ink-500">
              {documents.length === 0
                ? "No documents yet. Upload your first document to get started."
                : "No documents match your search."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredDocs.map((doc, idx) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="academic-card group rounded-2xl p-5"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-100 to-accent-200">
                    <FileText className="h-5 w-5 text-accent-700" />
                  </div>
                  <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-600">
                    {doc.fileType}
                  </span>
                </div>
                <h3 className="line-clamp-1 text-sm font-semibold text-ink-900">
                  {doc.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">
                  {doc.summary || truncate(doc.content, 120)}
                </p>

                {doc.keywords && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {doc.keywords
                      .split(",")
                      .slice(0, 3)
                      .map((k, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-accent-50 px-2 py-0.5 text-[10px] text-accent-700"
                        >
                          {k.trim()}
                        </span>
                      ))}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 text-xs text-ink-500">
                  <div className="flex items-center gap-2">
                    <span>{formatBytes(doc.fileSize)}</span>
                    <span>·</span>
                    <span>{formatRelativeTime(doc.uploadedAt)}</span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                    <button
                      onClick={() => setSelectedDoc(doc)}
                      className="rounded-md p-1.5 hover:bg-ink-100"
                      title="View"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="rounded-md p-1.5 text-red-500 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Document viewer modal */}
        <AnimatePresence>
          {selectedDoc && (
            <DocumentViewer
              document={selectedDoc}
              onClose={() => setSelectedDoc(null)}
            />
          )}
        </AnimatePresence>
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
  value: string | number;
  color: string;
}) {
  return (
    <div className="academic-card rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold text-ink-900">{value}</div>
          <div className="mt-0.5 text-xs font-medium text-ink-500">{label}</div>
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

function DocumentViewer({
  document,
  onClose,
}: {
  document: Document;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-ink-100 p-5">
          <div>
            <h2 className="text-lg font-semibold text-ink-900">
              {document.title}
            </h2>
            <p className="mt-0.5 text-xs text-ink-500">
              {document.filename} · {formatBytes(document.fileSize)} ·{" "}
              {formatRelativeTime(document.uploadedAt)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-ink-500 hover:bg-ink-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-6">
          {document.summary && (
            <div className="mb-4 rounded-xl bg-accent-50/50 p-4">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent-700">
                AI Summary
              </div>
              <p className="text-sm leading-relaxed text-ink-700">
                {document.summary}
              </p>
            </div>
          )}
          {document.keywords && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {document.keywords.split(",").map((k, i) => (
                <span
                  key={i}
                  className="rounded-full bg-ink-100 px-2.5 py-1 text-xs text-ink-700"
                >
                  {k.trim()}
                </span>
              ))}
            </div>
          )}
          <div className="text-sm leading-relaxed text-ink-700 whitespace-pre-wrap">
            {document.content}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
