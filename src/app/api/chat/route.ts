import { NextResponse } from "next/server";
import { chat } from "@/lib/ai";
import { db } from "@/db";
import { conversations, messages, documents, users } from "@/db/schema";
import { eq, desc, inArray } from "drizzle-orm";

export const runtime = "nodejs";
export const maxDuration = 60;

async function getDefaultUserId(): Promise<number> {
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, "demo@research.ai"))
    .limit(1);

  if (existing.length > 0) return existing[0].id;

  const [created] = await db
    .insert(users)
    .values({
      email: "demo@research.ai",
      name: "Demo Researcher",
      role: "researcher",
    })
    .returning();

  return created.id;
}

export async function GET() {
  try {
    const userId = await getDefaultUserId();
    const convos = await db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.updatedAt));
    return NextResponse.json({ conversations: convos });
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const {
      conversationId,
      message,
      documentIds = [],
    } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }

    const userId = await getDefaultUserId();

    // Get or create conversation
    let convId = conversationId;
    if (!convId) {
      const [newConv] = await db
        .insert(conversations)
        .values({
          userId,
          title: message.slice(0, 80),
          documentIds,
        })
        .returning();
      convId = newConv.id;
    } else {
      await db
        .update(conversations)
        .set({ updatedAt: new Date() })
        .where(eq(conversations.id, convId));
    }

    // Save user message
    await db.insert(messages).values({
      conversationId: convId,
      role: "user",
      content: message,
    });

    // Build context from documents
    let contextText = "";
    let relevantDocs: { id: number; title: string; content: string; summary?: string | null }[] =
      [];

    if (documentIds.length > 0) {
      relevantDocs = await db
        .select()
        .from(documents)
        .where(inArray(documents.id, documentIds));
      contextText = relevantDocs
        .map(
          (d, i) =>
            `[Document ${i + 1}: "${d.title}"]\n${(d.summary || d.content).slice(0, 4000)}`
        )
        .join("\n\n---\n\n");
    } else {
      // Auto-search all docs
      const allDocs = await db.select().from(documents);
      const queryTerms: string[] = message
        .toLowerCase()
        .split(/\s+/)
        .filter((t: string) => t.length > 3);
      relevantDocs = allDocs
        .map((d) => {
          const text = `${d.title} ${d.summary || ""} ${d.content}`.toLowerCase();
          let score = 0;
          for (const t of queryTerms) {
            if (text.includes(t)) score++;
          }
          return { ...d, score };
        })
        .filter((d) => d.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      if (relevantDocs.length > 0) {
        contextText = relevantDocs
          .map(
            (d, i) =>
              `[Document ${i + 1}: "${d.title}"]\n${(d.summary || d.content).slice(0, 4000)}`
          )
          .join("\n\n---\n\n");
      }
    }

    // Get conversation history
    const history = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, convId))
      .orderBy(messages.createdAt);

    const chatHistory = history.slice(0, -1).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    const systemPrompt = `You are ScholarMind, an expert AI research assistant. You help users analyze, understand, and synthesize information from their research documents.

${contextText ? `You have access to the following research documents:\n\n${contextText}\n\nWhen answering, reference relevant documents using [Document N: "Title"] notation. Be precise, cite sources, and provide well-structured academic responses.` : "Note: No specific documents are currently selected. Answer based on your general knowledge."}

Guidelines:
- Be precise and cite specific documents when relevant
- Use markdown formatting (headers, bullets, tables)
- Provide nuanced, well-reasoned analysis
- Acknowledge limitations and uncertainties
- Suggest follow-up research directions`;

    const fullHistory: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: systemPrompt },
      ...chatHistory,
      { role: "user", content: message },
    ];

    const response = await chat(fullHistory, { temperature: 0.4, maxTokens: 2500 });

    // Save assistant response
    await db.insert(messages).values({
      conversationId: convId,
      role: "assistant",
      content: response,
      citations: relevantDocs.map((d) => d.id),
    });

    return NextResponse.json({
      response,
      conversationId: convId,
      citations: relevantDocs.map((d) => ({ id: d.id, title: d.title })),
    });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Chat failed: " + (error as Error).message },
      { status: 500 }
    );
  }
}
