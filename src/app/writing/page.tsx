"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PenTool,
  FileText,
  FileDown,
  FileCode,
  Presentation,
  Copy,
  Check,
  Download,
  Sparkles,
  Loader2,
  BookOpen,
  Lightbulb,
  Target,
  Microscope,
  CheckCircle2,
  BarChart3,
  MessageSquare,
  BookMarked,
  Rocket,
  GraduationCap,
  ListTree,
  ChevronRight,
  ChevronLeft,
  Save,
  Plus,
  Trash2,
} from "lucide-react";
import { marked } from "marked";

type Document = {
  id: number;
  title: string;
  filename: string;
};

type Project = {
  id: number;
  title: string;
  topic: string;
  abstract?: string | null;
  introduction?: string | null;
  methodology?: string | null;
  results?: string | null;
  discussion?: string | null;
  conclusion?: string | null;
  futureWork?: string | null;
  literatureReview?: string | null;
  researchGaps?: string | null;
  documentIds?: number[] | null;
};

const SECTIONS = [
  { id: "abstract", label: "Abstract", icon: FileText, color: "from-blue-500 to-cyan-600" },
  { id: "introduction", label: "Introduction", icon: BookOpen, color: "from-violet-500 to-purple-600" },
  { id: "literature", label: "Literature Review", icon: BookMarked, color: "from-emerald-500 to-teal-600" },
  { id: "gaps", label: "Research Gaps", icon: Target, color: "from-red-500 to-rose-600" },
  { id: "methodology", label: "Methodology", icon: Microscope, color: "from-indigo-500 to-violet-600" },
  { id: "results", label: "Results", icon: BarChart3, color: "from-amber-500 to-orange-600" },
  { id: "discussion", label: "Discussion", icon: MessageSquare, color: "from-pink-500 to-rose-600" },
  { id: "conclusion", label: "Conclusion", icon: CheckCircle2, color: "from-green-500 to-emerald-600" },
  { id: "future", label: "Future Work", icon: Rocket, color: "from-orange-500 to-red-600" },
  { id: "thesis", label: "Thesis Statement", icon: GraduationCap, color: "from-purple-500 to-fuchsia-600" },
  { id: "outline", label: "Full Outline", icon: ListTree, color: "from-cyan-500 to-blue-600" },
  { id: "presentation", label: "Presentation", icon: Presentation, color: "from-fuchsia-500 to-pink-600" },
];

export default function WritingPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [topic, setTopic] = useState("");
  const [section, setSection] = useState("abstract");
  const [generated, setGenerated] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/documents").then((r) => r.json()),
    ]).then(([projData, docData]) => {
      setProjects(projData.projects || []);
      setDocuments(docData.documents || []);
      if (projData.projects && projData.projects.length > 0) {
        setCurrentProject(projData.projects[0]);
      }
    });
  }, []);

  const createProject = async () => {
    if (!newProjectTitle.trim()) return;
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newProjectTitle, topic, documentIds: selectedDocs }),
    });
    const data = await res.json();
    setProjects((p) => [data.project, ...p]);
    setCurrentProject(data.project);
    setShowNewProject(false);
    setNewProjectTitle("");
  };

  const deleteProject = async (id: number) => {
    if (!confirm("Delete this project?")) return;
    setProjects((p) => p.filter((proj) => proj.id !== id));
    if (currentProject?.id === id) {
      setCurrentProject(projects[0] || null);
    }
  };

  const generate = async () => {
    if (!topic && selectedDocs.length === 0) {
      alert("Please provide a topic or select documents");
      return;
    }
    setLoading(true);
    setGenerated("");
    try {
      const res = await fetch("/api/writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section,
          topic,
          documentIds: selectedDocs,
          projectId: currentProject?.id,
        }),
      });
      const data = await res.json();
      setGenerated(data.response || "");
      // Reload project to get saved content
      if (currentProject) {
        const projRes = await fetch("/api/projects");
        const projData = await projRes.json();
        setProjects(projData.projects || []);
        const updated = projData.projects?.find((p: Project) => p.id === currentProject.id);
        if (updated) setCurrentProject(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportAs = (format: "md" | "txt" | "html") => {
    let content = generated;
    let mime = "text/plain";
    if (format === "html") {
      content = marked.parse(generated) as string;
      mime = "text/html";
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${section}.${format}`;
    a.click();
  };

  const toggleDoc = (id: number) => {
    setSelectedDocs((s) =>
      s.includes(id) ? s.filter((d) => d !== id) : [...s, id]
    );
  };

  const currentSection = SECTIONS.find((s) => s.id === section);

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
              <PenTool className="h-3.5 w-3.5" />
              AI Writing Assistant
            </div>
            <h1 className="text-3xl font-bold text-ink-900">
              Research paper & thesis writing
            </h1>
            <p className="mt-1 text-ink-600">
              Generate structured academic content with AI assistance.
            </p>
          </div>
          <button
            onClick={() => setShowNewProject(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Project sidebar */}
          <div className="lg:col-span-3">
            <div className="academic-card rounded-2xl p-4">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
                Projects
              </h2>
              {projects.length === 0 ? (
                <div className="rounded-xl border border-dashed border-ink-200 p-4 text-center text-xs text-ink-500">
                  No projects yet
                </div>
              ) : (
                <div className="space-y-1">
                  {projects.map((proj) => (
                    <div
                      key={proj.id}
                      className={`group flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                        currentProject?.id === proj.id
                          ? "bg-accent-50 text-accent-900"
                          : "text-ink-700 hover:bg-ink-100"
                      }`}
                    >
                      <button
                        onClick={() => {
                          setCurrentProject(proj);
                          setTopic(proj.topic);
                          setSelectedDocs(proj.documentIds || []);
                        }}
                        className="flex-1 truncate text-left"
                      >
                        <div className="truncate font-medium">{proj.title}</div>
                        <div className="line-clamp-1 text-[10px] text-ink-500">
                          {proj.topic}
                        </div>
                      </button>
                      <button
                        onClick={() => deleteProject(proj.id)}
                        className="opacity-0 transition group-hover:opacity-100"
                      >
                        <Trash2 className="h-3 w-3 text-ink-400 hover:text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Main content */}
          <div className="space-y-6 lg:col-span-9">
            {/* Section selector */}
            <div className="academic-card rounded-2xl p-5">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
                Section
              </h2>
              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {SECTIONS.map((s) => {
                  const Icon = s.icon;
                  const isActive = section === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSection(s.id)}
                      className={`group flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                        isActive
                          ? "border-accent-300 bg-accent-50/50 shadow-sm"
                          : "border-ink-200 hover:border-ink-300"
                      }`}
                    >
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${
                          s.color
                        } shadow-sm`}
                      >
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="text-sm font-semibold text-ink-900">
                        {s.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input area */}
            <div className="academic-card rounded-2xl p-5">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
                Topic
              </h2>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., The role of AI in modern healthcare diagnostics"
                className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 placeholder-ink-400 transition focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
              />

              <h2 className="mb-3 mt-5 text-xs font-semibold uppercase tracking-wider text-ink-500">
                Source Documents ({selectedDocs.length})
              </h2>
              {documents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-ink-200 p-4 text-center text-xs text-ink-500">
                  No documents. Upload in{" "}
                  <a href="/library" className="text-accent-600 hover:underline">
                    Library
                  </a>
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {documents.map((doc) => {
                    const isSelected = selectedDocs.includes(doc.id);
                    return (
                      <button
                        key={doc.id}
                        onClick={() => toggleDoc(doc.id)}
                        className={`flex items-center gap-2 rounded-lg border p-2 text-left text-xs transition ${
                          isSelected
                            ? "border-accent-300 bg-accent-50/50"
                            : "border-ink-200 hover:border-ink-300"
                        }`}
                      >
                        <div
                          className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border-2 transition ${
                            isSelected
                              ? "border-accent-500 bg-accent-500"
                              : "border-ink-300"
                          }`}
                        >
                          {isSelected && (
                            <Check className="h-2 w-2 text-white" />
                          )}
                        </div>
                        <span className="truncate text-ink-700">{doc.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                onClick={generate}
                disabled={loading}
                className="glow-button mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    {currentSection && <currentSection.icon className="h-4 w-4" />}
                    Generate {currentSection?.label}
                  </>
                )}
              </button>
            </div>

            {/* Output */}
            {generated && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="academic-card overflow-hidden rounded-2xl"
              >
                <div className="flex items-center justify-between border-b border-ink-100 bg-gradient-to-r from-ink-50 to-white px-5 py-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
                    {currentSection && <currentSection.icon className="h-4 w-4 text-accent-600" />}
                    {currentSection?.label} Draft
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
                    <div className="relative">
                      <button
                        onClick={() => setShowExport((s) => !s)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-50"
                      >
                        <Download className="h-3 w-3" />
                        Export
                      </button>
                      <AnimatePresence>
                        {showExport && (
                          <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="absolute right-0 top-full z-10 mt-1 w-40 rounded-xl border border-ink-200 bg-white p-1 shadow-lg"
                          >
                            <button
                              onClick={() => {
                                exportAs("md");
                                setShowExport(false);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs hover:bg-ink-50"
                            >
                              <FileCode className="h-3 w-3" />
                              Markdown
                            </button>
                            <button
                              onClick={() => {
                                exportAs("html");
                                setShowExport(false);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs hover:bg-ink-50"
                            >
                              <FileCode className="h-3 w-3" />
                              HTML
                            </button>
                            <button
                              onClick={() => {
                                exportAs("txt");
                                setShowExport(false);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs hover:bg-ink-50"
                            >
                              <FileText className="h-3 w-3" />
                              Plain Text
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
                <div
                  className="prose-academic max-w-none p-6"
                  dangerouslySetInnerHTML={{
                    __html: marked.parse(generated) as string,
                  }}
                />
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* New Project Modal */}
      <AnimatePresence>
        {showNewProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
            onClick={() => setShowNewProject(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <h2 className="text-lg font-bold text-ink-900">New Research Project</h2>
              <p className="mt-1 text-sm text-ink-500">
                Create a project to organize your research writing.
              </p>
              <input
                type="text"
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
                placeholder="Project title"
                className="mt-4 w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
                autoFocus
              />
              <div className="mt-3 flex justify-end gap-2">
                <button
                  onClick={() => setShowNewProject(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-ink-600 hover:bg-ink-100"
                >
                  Cancel
                </button>
                <button
                  onClick={createProject}
                  className="rounded-lg bg-ink-900 px-4 py-1.5 text-sm font-semibold text-white hover:bg-ink-800"
                >
                  Create
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
