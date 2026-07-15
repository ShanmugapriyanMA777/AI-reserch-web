import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents, searchHistory } from "@/db/schema";
import { eq, ilike, or, sql } from "drizzle-orm";
import { simpleSemanticSearch } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";
    const type = searchParams.get("type") || "semantic";
    const fileType = searchParams.get("fileType") || "";
    const dateFrom = searchParams.get("dateFrom") || "";
    const dateTo = searchParams.get("dateTo") || "";

    if (!query.trim()) {
      return NextResponse.json({ results: [], query });
    }

    const allDocs = await db.select().from(documents);

    let results: { documentId: number; score: number; snippet: string; document: typeof allDocs[number] }[] = [];

    if (type === "semantic") {
      const searchResults = simpleSemanticSearch(query, allDocs);
      results = searchResults
        .map((r) => {
          const doc = allDocs.find((d) => d.id === r.documentId);
          return doc ? { ...r, document: doc } : null;
        })
        .filter((r): r is NonNullable<typeof r> => r !== null);
    } else {
      const pattern = `%${query}%`;
      const filtered = allDocs.filter((d) => {
        const matchText = or(
          ilike(documents.title, pattern),
          ilike(documents.content, pattern),
          ilike(documents.summary, pattern),
          ilike(documents.keywords, pattern)
        );
        return matchText;
      });
      results = filtered.map((d) => ({
        documentId: d.id,
        score: 1,
        snippet: d.summary || d.content.slice(0, 200),
        document: d,
      }));
    }

    // Apply filters
    if (fileType) {
      results = results.filter(
        (r) => r.document.fileType.toLowerCase() === fileType.toLowerCase()
      );
    }
    if (dateFrom) {
      const from = new Date(dateFrom);
      results = results.filter(
        (r) => new Date(r.document.uploadedAt) >= from
      );
    }
    if (dateTo) {
      const to = new Date(dateTo);
      results = results.filter(
        (r) => new Date(r.document.uploadedAt) <= to
      );
    }

    // Log search
    await db.insert(searchHistory).values({
      userId: 1,
      query,
      type,
      results: { count: results.length },
    });

    return NextResponse.json({ results, query, type });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
