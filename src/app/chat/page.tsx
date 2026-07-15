"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Send,
  Plus,
  Loader2,
  Trash2,
  FileText,
  CheckCircle2,
  Bot,
  User,
  Sparkles,
} from "lucide-react";
import { marked } from "marked";
import { formatRelativeTime } from "@/lib/utils";

type Document = {
  id: number;
  title: string;
  filename: string;
  fileType: string;
};

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

type Conversation = {
  id: number;
  title: string;
  documentIds: number[];
  updatedAt: string;
};

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConvId, setCurrentConvId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/chat").then((r) => r.json()),
      fetch("/api/documents").then((r) => r.json()),
    ]).then(([chatData, docData]) => {
      setConversations(chatData.conversations || []);
      setDocuments(docData.documents || []);
      setInitialLoading(false);
    });
  }, []);

  useEffect(() => {
    if (currentConvId) {
      fetch(`/api/conversations/${currentConvId}`)
        .then((r) => r.json())
        .then((data) => {
          setMessages(data.messages || []);
          setSelectedDocs(data.conversation?.documentIds || []);
        });
    } else {
      setMessages([]);
      setSelectedDocs([]);
    }
  }, [currentConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput("");
    const tempMsg: Message = {
      id: Date.now(),
      role: "user",
      content: userMessage,
      createdAt: new Date().toISOString(),
    };
    setMessages((m) => [...m, tempMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: currentConvId,
          message: userMessage,
          documentIds: selectedDocs,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      if (!currentConvId && data.conversationId) {
        setCurrentConvId(data.conversationId);
        // Refresh conversations
        const chatData = await fetch("/api/chat").then((r) => r.json());
        setConversations(chatData.conversations || []);
      }

      const assistantMsg: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.response,
        createdAt: new Date().toISOString(),
      };
      setMessages((m) => [...m, assistantMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: `I apologize, but I encountered an error: ${(err as Error).message}`,
        createdAt: new Date().toISOString(),
      };
      setMessages((m) => [...m, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setCurrentConvId(null);
    setMessages([]);
    setSelectedDocs([]);
  };

  const deleteConversation = async (id: number) => {
    if (!confirm("Delete this conversation?")) return;
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    setConversations((cs) => cs.filter((c) => c.id !== id));
    if (currentConvId === id) startNewChat();
  };

  const toggleDoc = (id: number) => {
    setSelectedDocs((s) =>
      s.includes(id) ? s.filter((d) => d !== id) : [...s, id]
    );
  };

  if (initialLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-400" />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-ink-200/60 bg-white md:flex">
        <div className="border-b border-ink-100 p-4">
          <button
            onClick={startNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800"
          >
            <Plus className="h-4 w-4" />
            New Conversation
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
            Recent
          </div>
          {conversations.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-ink-500">
              No conversations yet
            </div>
          ) : (
            <div className="space-y-1">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={`group flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                    currentConvId === conv.id
                      ? "bg-accent-50 text-accent-900"
                      : "text-ink-700 hover:bg-ink-100"
                  }`}
                >
                  <button
                    onClick={() => setCurrentConvId(conv.id)}
                    className="flex-1 truncate text-left"
                  >
                    <div className="truncate text-sm font-medium">
                      {conv.title}
                    </div>
                    <div className="text-[10px] text-ink-500">
                      {formatRelativeTime(conv.updatedAt)}
                    </div>
                  </button>
                  <button
                    onClick={() => deleteConversation(conv.id)}
                    className="opacity-0 transition group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-ink-400 hover:text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-ink-100 p-3">
          <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
            Context ({selectedDocs.length})
          </div>
          <div className="max-h-40 space-y-1 overflow-y-auto">
            {documents.length === 0 ? (
              <div className="px-2 text-xs text-ink-500">
                No documents. <a href="/library" className="text-accent-600">Upload</a>
              </div>
            ) : (
              documents.slice(0, 8).map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => toggleDoc(doc.id)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition ${
                    selectedDocs.includes(doc.id)
                      ? "bg-accent-50 text-accent-900"
                      : "text-ink-600 hover:bg-ink-100"
                  }`}
                >
                  <FileText className="h-3 w-3 shrink-0" />
                  <span className="truncate">{doc.title}</span>
                  {selectedDocs.includes(doc.id) && (
                    <CheckCircle2 className="ml-auto h-3 w-3 text-accent-600" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* Main chat */}
      <div className="flex flex-1 flex-col bg-gradient-to-b from-ink-50/50 to-white">
        {messages.length === 0 && !loading ? (
          <div className="flex flex-1 items-center justify-center p-8">
            <div className="max-w-md text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-500 to-accent-700 shadow-xl shadow-accent-500/30">
                <MessageSquare className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-ink-900">
                Start a research conversation
              </h2>
              <p className="mt-2 text-ink-600">
                Chat with your documents. Get answers, cross-reference sources,
                and explore ideas.
              </p>
              <div className="mt-6 grid gap-2">
                {[
                  "Summarize my uploaded documents",
                  "What are the main themes across my research?",
                  "Compare findings between documents",
                  "Identify research gaps in my field",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-left text-sm text-ink-700 transition hover:border-accent-300 hover:bg-accent-50/30"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-3xl space-y-6 p-6">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 shadow-md">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      msg.role === "user"
                        ? "bg-ink-900 text-white"
                        : "border border-ink-200/60 bg-white text-ink-900 shadow-sm"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <div
                        className="prose-academic max-w-none text-sm"
                        dangerouslySetInnerHTML={{
                          __html: marked.parse(msg.content) as string,
                        }}
                      />
                    ) : (
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {msg.content}
                      </div>
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 shadow-md">
                      <User className="h-4 w-4 text-white" />
                    </div>
                  )}
                </motion.div>
              ))}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 shadow-md">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl border border-ink-200/60 bg-white px-4 py-3 text-sm text-ink-600 shadow-sm">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse text-accent-600" />
                    <span className="animate-pulse">Thinking...</span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-ink-200/60 bg-white/80 backdrop-blur">
          <div className="mx-auto max-w-3xl p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-end gap-2"
            >
              <div className="flex-1">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Ask anything about your research..."
                  rows={1}
                  className="w-full resize-none rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm text-ink-900 placeholder-ink-400 transition focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
                  style={{ maxHeight: "120px" }}
                />
              </div>
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ink-900 text-white transition hover:bg-ink-800 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>
            <p className="mt-2 text-center text-[10px] text-ink-400">
              ScholarMind can make mistakes. Verify important information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
