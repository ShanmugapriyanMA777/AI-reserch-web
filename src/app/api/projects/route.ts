import { NextResponse } from "next/server";
import { db } from "@/db";
import { researchProjects } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export const runtime = "nodejs";

async function getUserId(): Promise<number> {
  const { users } = await import("@/db/schema");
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
    const userId = await getUserId();
    const projects = await db
      .select()
      .from(researchProjects)
      .where(eq(researchProjects.userId, userId))
      .orderBy(desc(researchProjects.updatedAt));
    return NextResponse.json({ projects });
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { title, topic, documentIds = [] } = await request.json();
    const userId = await getUserId();
    const [project] = await db
      .insert(researchProjects)
      .values({
        userId,
        title: title || "Untitled Research",
        topic: topic || "",
        documentIds,
      })
      .returning();
    return NextResponse.json({ project });
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
