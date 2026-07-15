import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents, conversations, activityLog, apiUsage, users } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, "demo@research.ai"))
      .limit(1);

    if (!user) {
      return NextResponse.json({
        stats: { documents: 0, conversations: 0, storageUsed: 0, storageLimit: 1073741824, recentActivity: [] },
        documents: [],
        conversations: [],
        activity: [],
      });
    }

    const allDocs = await db
      .select()
      .from(documents)
      .where(eq(documents.userId, user.id))
      .orderBy(desc(documents.uploadedAt));

    const allConvos = await db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, user.id))
      .orderBy(desc(conversations.updatedAt))
      .limit(5);

    const activity = await db
      .select()
      .from(activityLog)
      .where(eq(activityLog.userId, user.id))
      .orderBy(desc(activityLog.createdAt))
      .limit(20);

    // Aggregate stats
    const fileTypeStats = allDocs.reduce((acc, d) => {
      acc[d.fileType] = (acc[d.fileType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      stats: {
        documents: allDocs.length,
        conversations: allConvos.length,
        storageUsed: user.storageUsed,
        storageLimit: user.storageLimit,
        totalSize: allDocs.reduce((sum, d) => sum + d.fileSize, 0),
        fileTypeStats,
      },
      documents: allDocs.slice(0, 5),
      conversations: allConvos,
      activity,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
