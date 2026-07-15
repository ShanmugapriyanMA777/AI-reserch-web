import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents, activityLog, users } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { processFile, detectFileType } from "@/lib/file-processors";
import { summarize, extractKeywords } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Ensure default user
    let user = await db
      .select()
      .from(users)
      .where(eq(users.email, "demo@research.ai"))
      .limit(1);

    let userId: number;
    if (user.length === 0) {
      const [created] = await db
        .insert(users)
        .values({
          email: "demo@research.ai",
          name: "Demo Researcher",
          role: "researcher",
        })
        .returning();
      userId = created.id;
    } else {
      userId = user[0].id;
    }

    const filename = file.name;
    const fileType = detectFileType(filename);
    const fileSize = file.size;

    // Process file
    const processed = await processFile(file, filename);

    // Generate summary and keywords
    const [summary, keywords] = await Promise.all([
      processed.content.length > 200
        ? summarize(processed.content, 200).catch(() => null)
        : Promise.resolve(null),
      extractKeywords(processed.content.slice(0, 4000)).catch(() => []),
    ]);

    // Insert document
    const [doc] = await db
      .insert(documents)
      .values({
        userId,
        title: filename.replace(/\.[^/.]+$/, ""),
        filename,
        fileType,
        fileSize,
        content: processed.content.slice(0, 100000),
        summary: summary || processed.content.slice(0, 300),
        keywords: keywords.join(", "),
        metadata: processed.metadata,
      })
      .returning();

    // Update storage
    await db
      .update(users)
      .set({ storageUsed: sql`${users.storageUsed} + ${fileSize}` })
      .where(eq(users.id, userId));

    // Log activity
    await db.insert(activityLog).values({
      userId,
      type: "upload",
      description: `Uploaded ${fileType}: ${filename}`,
      metadata: { documentId: doc.id, fileSize },
    });

    return NextResponse.json({ document: doc });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Upload failed: " + (error as Error).message },
      { status: 500 }
    );
  }
}
