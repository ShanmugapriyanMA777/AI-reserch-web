import { NextResponse } from "next/server";
import { chat } from "@/lib/ai";
import { db } from "@/db";
import { documents, researchProjects, activityLog } from "@/db/schema";
import { inArray } from "drizzle-orm";

export const runtime = "nodejs";
export const maxDuration = 90;

const SECTION_PROMPTS: Record<string, string> = {
  abstract: `Write a structured academic abstract (200-300 words) with these sections:
- Background
- Objectives
- Methods
- Results
- Conclusion
- Keywords`,

  introduction: `Write a comprehensive academic introduction with:
- Hook/Context
- Background and motivation
- Problem statement
- Research questions/objectives
- Scope and significance
- Structure overview`,

  methodology: `Write a detailed research methodology section with:
- Research design and approach
- Research questions and hypotheses
- Data collection methods
- Sampling strategy
- Analytical procedures
- Validity and reliability
- Ethical considerations
- Limitations`,

  results: `Write a results section with:
- Descriptive findings
- Statistical outcomes
- Themes and patterns
- Comparison with hypotheses
- Visual data representation suggestions`,

  discussion: `Write a discussion section with:
- Interpretation of findings
- Comparison with existing literature
- Theoretical implications
- Practical implications
- Limitations
- Future research directions`,

  conclusion: `Write a conclusion with:
- Summary of key findings
- Contributions to knowledge
- Theoretical and practical implications
- Limitations
- Final remarks`,

  literature: `Write a comprehensive literature review with:
- Introduction
- Theoretical framework
- Thematic synthesis
- Methodological review
- Gaps in the literature
- Synthesis and critique`,

  gaps: `Identify research gaps and opportunities:
- Methodological gaps
- Theoretical gaps
- Empirical gaps
- Contextual gaps
- Specific research questions
- Suggested approaches`,

  future: `Outline future research directions:
- Short-term research agenda
- Long-term vision
- Methodological innovations
- Theoretical developments
- Applied research
- Collaboration opportunities`,

  thesis: `Write a thesis statement with:
- Clear position
- Scope and boundaries
- Key arguments
- Significance
- Originality`,

  outline: `Create a detailed research paper outline with:
- Title
- Abstract guidance
- Section structure (3-5 levels)
- Key content for each section
- Word count targets
- Timeline`,

  presentation: `Create a presentation slide structure:
- Title slide
- Outline
- Background slides
- Key findings
- Discussion points
- Conclusions
- Q&A
Include speaker notes suggestions.`,
};

export async function POST(request: Request) {
  try {
    const { section, topic, documentIds = [], projectId } = await request.json();

    if (!SECTION_PROMPTS[section] && section !== "custom") {
      return NextResponse.json({ error: "Invalid section" }, { status: 400 });
    }

    let documentsContext = "";
    if (documentIds.length > 0) {
      const docs = await db
        .select()
        .from(documents)
        .where(inArray(documents.id, documentIds));

      documentsContext = docs
        .map(
          (d, i) =>
            `[Document ${i + 1}: "${d.title}"]\n${(d.summary || d.content).slice(0, 5000)}`
        )
        .join("\n\n---\n\n");
    }

    const systemPrompt = SECTION_PROMPTS[section] || "You are an academic writing assistant.";
    const userMessage = `Topic: ${topic}\n\nResearch Materials:\n${documentsContext || "No specific documents - use general academic knowledge"}`;

    const response = await chat(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      { temperature: 0.5, maxTokens: 3000 }
    );

    // Save to project if projectId provided
    if (projectId) {
      const fieldMap: Record<string, string> = {
        abstract: "abstract",
        introduction: "introduction",
        methodology: "methodology",
        results: "results",
        discussion: "discussion",
        conclusion: "conclusion",
        literature: "literatureReview",
        gaps: "researchGaps",
        future: "futureWork",
      };
      const field = fieldMap[section];
      if (field) {
        await db
          .update(researchProjects)
          .set({ [field]: response, updatedAt: new Date() })
          .where(inArray(researchProjects.id, [projectId]));
      }
    }

    return NextResponse.json({ response, section });
  } catch (error) {
    console.error("Writing error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
