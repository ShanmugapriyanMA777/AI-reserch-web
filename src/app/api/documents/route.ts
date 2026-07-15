import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents, activityLog, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    await ensureDefaultUser();
    const docs = await db
      .select()
      .from(documents)
      .orderBy(desc(documents.uploadedAt));
    return NextResponse.json({ documents: docs });
  } catch (error) {
    console.error("Get documents error:", error);
    return NextResponse.json(
      { error: "Failed to fetch documents" },
      { status: 500 }
    );
  }
}

export async function ensureDefaultUser(): Promise<number> {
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
