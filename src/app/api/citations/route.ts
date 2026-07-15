import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { inArray } from "drizzle-orm";
import { generateCitation, generateReferences, type DocumentForCitation } from "@/lib/citations";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { documentIds, format } = await request.json();

    if (!documentIds || documentIds.length === 0) {
      return NextResponse.json({ error: "No documents" }, { status: 400 });
    }

    const docs = await db
      .select()
      .from(documents)
      .where(inArray(documents.id, documentIds));

    const formatted = docs.map((d) => ({
      id: d.id,
      title: d.title,
      citation: generateCitation(
        {
          title: d.title,
          authors: d.authors || undefined,
          year: d.year || undefined,
          filename: d.filename,
        } as DocumentForCitation,
        format
      ),
    }));

    const references = generateReferences(
      docs.map((d) => ({
        title: d.title,
        authors: d.authors || undefined,
        year: d.year || undefined,
        filename: d.filename,
      })) as DocumentForCitation[],
      format
    );

    return NextResponse.json({ citations: formatted, references, format });
  } catch (error) {
    console.error("Citation error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
