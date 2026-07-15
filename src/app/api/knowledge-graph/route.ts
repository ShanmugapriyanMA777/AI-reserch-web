import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents, knowledgeNodes, knowledgeEdges } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { buildKnowledgeGraph } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET() {
  try {
    const userId = 1;
    const docs = await db.select().from(documents);
    const nodes = await db
      .select()
      .from(knowledgeNodes)
      .where(eq(knowledgeNodes.userId, userId));
    const edges = await db
      .select()
      .from(knowledgeEdges)
      .where(eq(knowledgeEdges.userId, userId));

    return NextResponse.json({
      documents: docs,
      nodes: nodes.map((n) => ({
        id: n.id,
        label: n.label,
        type: n.type,
        x: n.x,
        y: n.y,
        size: n.size,
        cluster: n.cluster,
        documentId: n.documentId,
      })),
      edges: edges.map((e) => ({
        id: e.id,
        source: e.sourceId,
        target: e.targetId,
        label: e.label,
        weight: e.weight,
      })),
    });
  } catch (error) {
    console.error("Knowledge graph error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = 1;
    const docs = await db.select().from(documents);

    // Clear existing
    await db.delete(knowledgeNodes).where(eq(knowledgeNodes.userId, userId));
    await db.delete(knowledgeEdges).where(eq(knowledgeEdges.userId, userId));

    // Build new graph
    const { nodes, edges, nodeIndex } = buildKnowledgeGraph(docs, userId);

    // Insert nodes
    const nodeIdMap = new Map<string, number>();
    for (const n of nodes) {
      const [inserted] = await db
        .insert(knowledgeNodes)
        .values(n)
        .returning();
      const key = `${n.type}-${n.label}`;
      nodeIdMap.set(key, inserted.id);
    }

    // Insert edges
    for (const e of edges) {
      const sourceId = nodeIdMap.get(e.source);
      const targetId = nodeIdMap.get(e.target);
      if (sourceId && targetId) {
        await db.insert(knowledgeEdges).values({
          userId,
          sourceId,
          targetId,
          weight: e.weight,
        });
      }
    }

    return NextResponse.json({ success: true, nodeCount: nodes.length, edgeCount: edges.length });
  } catch (error) {
    console.error("Build graph error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
