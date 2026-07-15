import { NextResponse } from "next/server";
import { chat } from "@/lib/ai";
import { db } from "@/db";
import { documents, activityLog } from "@/db/schema";
import { inArray } from "drizzle-orm";

export const runtime = "nodejs";
export const maxDuration = 60;

const PROMPTS: Record<string, string> = {
  summarize: `You are an expert research assistant. Provide a comprehensive academic summary with the following structure:
## Executive Summary
[Brief 2-3 sentence overview]
## Key Points
[Bullet list of main findings]
## Main Arguments
[Core thesis and supporting arguments]
## Implications
[Significance and impact]`,

  compare: `You are an expert research analyst. Compare the provided documents with this structure:
## Comparison Overview
## Key Similarities
## Key Differences
| Dimension | Doc A | Doc B |
| Methodology | ... | ... |
| Findings | ... | ... |
| Conclusions | ... | ... |
## Synthesis
## Recommendations`,

  literature: `You are an academic writing specialist. Generate a literature review with:
## Introduction
## Theoretical Framework
## Thematic Analysis
### Theme 1: [Name]
### Theme 2: [Name]
### Theme 3: [Name]
## Gaps in the Literature
## Conclusion`,

  gaps: `You are a research strategist. Identify research gaps:
## Identified Gaps
### 1. Methodological Gaps
### 2. Theoretical Gaps
### 3. Empirical Gaps
### 4. Contextual Gaps
## Research Opportunities
## Recommended Research Questions`,

  methodology: `You are a research methods expert. Propose a rigorous methodology:
## Research Design
## Research Questions / Hypotheses
## Data Collection
## Sampling Strategy
## Analytical Framework
## Validity & Reliability
## Ethical Considerations
## Limitations`,

  conclusions: `You are an academic writing specialist. Generate conclusions with:
## Summary of Findings
## Theoretical Contributions
## Practical Implications
## Limitations
## Final Remarks`,

  future: `You are a research strategist. Outline future research directions:
## Short-term Research Agenda
## Long-term Research Vision
## Methodological Innovations
## Theoretical Developments
## Applied Research Opportunities
## Collaborative Partnerships`,

  explain: `You are a subject matter expert. Explain the topic clearly with:
## Core Concept
## Historical Context
## Key Components
## Practical Examples
## Significance
## Common Misconceptions`,

  citations: `You are a citation specialist. Provide citations in multiple formats:
## APA
## IEEE
## MLA
## Chicago
## Harvard
Include the document titles, authors, and dates.`,
};

export async function POST(request: Request) {
  try {
    const { type, documentIds, topic, customPrompt } = await request.json();

    const validTypes = Object.keys(PROMPTS);
    if (!validTypes.includes(type) && type !== "custom") {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    let documentsContext = "";
    type DocRow = {
      id: number;
      userId: number;
      title: string;
      content: string;
      summary?: string | null;
    };

    let docs: DocRow[] = [];

    if (documentIds && documentIds.length > 0) {
      docs = (await db
        .select()
        .from(documents)
        .where(inArray(documents.id, documentIds))) as DocRow[];

      documentsContext = docs
        .map(
          (d, i) =>
            `\n\n=== Document ${i + 1}: ${d.title} ===\n${(d.summary || d.content).slice(0, 6000)}`
        )
        .join("\n");
    }

    const systemPrompt =
      type === "custom"
        ? customPrompt
        : PROMPTS[type];

    const userMessage =
      type === "custom"
        ? `${topic || ""}\n\n${documentsContext}`
        : `${topic ? `Topic: ${topic}\n\n` : ""}Documents:${documentsContext}`;

    const response = await chat(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      { temperature: 0.4, maxTokens: 3000 }
    );

    // Log activity
    if (docs.length > 0) {
      await db.insert(activityLog).values({
        userId: docs[0].userId || 1,
        type: "research",
        description: `Generated ${type} research analysis`,
        metadata: { documentIds, type },
      });
    }

    return NextResponse.json({ response, type });
  } catch (error) {
    console.error("Research error:", error);
    return NextResponse.json(
      { error: "Research failed: " + (error as Error).message },
      { status: 500 }
    );
  }
}
