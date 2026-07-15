// Utility functions for the research platform
import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + " " + sizes[i];
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffDay > 7) return formatDate(d);
  if (diffDay > 0) return `${diffDay}d ago`;
  if (diffHour > 0) return `${diffHour}h ago`;
  if (diffMin > 0) return `${diffMin}m ago`;
  return "just now";
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}

export function simpleSemanticSearch(
  query: string,
  documents: { id: number; title: string; content: string; summary?: string | null }[]
): { documentId: number; score: number; snippet: string }[] {
  const queryTerms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);

  if (queryTerms.length === 0) return [];

  const results: { documentId: number; score: number; snippet: string }[] = [];

  for (const doc of documents) {
    const text = `${doc.title} ${doc.summary || ""} ${doc.content}`.toLowerCase();
    let score = 0;
    const firstMatchIdx: number[] = [];

    for (const term of queryTerms) {
      const regex = new RegExp(term, "gi");
      const matches = text.match(regex);
      if (matches) {
        score += matches.length;
        const idx = text.indexOf(term);
        if (idx >= 0 && firstMatchIdx.length === 0) {
          firstMatchIdx.push(idx);
        }
      }
    }

    // Title match boost
    const titleLower = doc.title.toLowerCase();
    for (const term of queryTerms) {
      if (titleLower.includes(term)) score *= 1.5;
    }

    if (score > 0) {
      const idx = firstMatchIdx[0] || 0;
      const snippetStart = Math.max(0, idx - 100);
      const snippet = doc.content.slice(snippetStart, snippetStart + 300);
      results.push({ documentId: doc.id, score, snippet });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 20);
}

export function extractConcepts(text: string, max = 15): string[] {
  const stopwords = new Set([
    "the", "a", "an", "and", "or", "but", "is", "are", "was", "were", "be",
    "been", "being", "have", "has", "had", "do", "does", "did", "will",
    "would", "could", "should", "may", "might", "must", "shall", "can",
    "need", "dare", "ought", "used", "to", "of", "in", "for", "on", "with",
    "at", "by", "from", "as", "into", "through", "during", "before", "after",
    "above", "below", "between", "out", "off", "over", "under", "again",
    "further", "then", "once", "here", "there", "when", "where", "why",
    "how", "all", "any", "both", "each", "few", "more", "most", "other",
    "some", "such", "no", "nor", "not", "only", "own", "same", "so", "than",
    "too", "very", "just", "also", "this", "that", "these", "those", "i",
    "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your",
    "yours", "yourself", "yourselves", "he", "him", "his", "himself", "she",
    "her", "hers", "herself", "it", "its", "itself", "they", "them", "their",
    "theirs", "themselves", "what", "which", "who", "whom", "whose", "if",
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopwords.has(w));

  const freq = new Map<string, number>();
  for (const word of words) {
    freq.set(word, (freq.get(word) || 0) + 1);
  }

  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([word]) => word);
}

export function buildKnowledgeGraph(
  documents: { id: number; title: string; content: string }[],
  userId: number
) {
  const nodes: {
    userId: number;
    documentId: number | null;
    label: string;
    type: string;
    size: number;
    cluster: string;
  }[] = [];

  const nodeIndex = new Map<string, number>();
  const edges: { userId: number; source: string; target: string; weight: number }[] = [];

  for (const doc of documents) {
    // Document node
    const docLabel = doc.title.length > 40 ? doc.title.slice(0, 40) + "..." : doc.title;
    nodeIndex.set(`doc-${doc.id}`, nodes.length);
    nodes.push({
      userId,
      documentId: doc.id,
      label: docLabel,
      type: "document",
      size: 30,
      cluster: "document",
    });

    // Concept nodes
    const concepts = extractConcepts(doc.content, 8);
    for (const concept of concepts) {
      const key = `concept-${concept}`;
      if (!nodeIndex.has(key)) {
        nodeIndex.set(key, nodes.length);
        nodes.push({
          userId,
          documentId: null,
          label: concept,
          type: "concept",
          size: 18,
          cluster: concept.slice(0, 3),
        });
      }
      edges.push({
        userId,
        source: `doc-${doc.id}`,
        target: key,
        weight: 1,
      });
    }
  }

  return { nodes, edges, nodeIndex };
}
