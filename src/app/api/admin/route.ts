import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, documents, activityLog, apiUsage } from "@/db/schema";
import { eq, desc, sql, sum, count } from "drizzle-orm";

export const runtime = "nodejs";

export async function GET() {
  try {
    const allUsers = await db.select().from(users);
    const allDocs = await db.select().from(documents);
    const recentActivity = await db
      .select()
      .from(activityLog)
      .orderBy(desc(activityLog.createdAt))
      .limit(50);

    const totalStorage = allUsers.reduce((s, u) => s + u.storageUsed, 0);
    const totalFiles = allDocs.length;
    const totalFileSize = allDocs.reduce((s, d) => s + d.fileSize, 0);

    // Activity by day
    const activityByType = recentActivity.reduce((acc, a) => {
      acc[a.type] = (acc[a.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      users: allUsers,
      stats: {
        totalUsers: allUsers.length,
        totalDocuments: totalFiles,
        totalStorage,
        totalFileSize,
        storageByRole: allUsers.reduce((acc, u) => {
          acc[u.role] = (acc[u.role] || 0) + u.storageUsed;
          return acc;
        }, {} as Record<string, number>),
      },
      activity: recentActivity,
      activityByType,
    });
  } catch (error) {
    console.error("Admin error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
