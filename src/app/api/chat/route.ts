import { NextResponse } from "next/server";
import { askClaude } from "@/lib/claude";
import { buildChatRefinementPrompt } from "@/lib/prompts";

function cleanJsonResponse(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
  else if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
  if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
  return cleaned.trim();
}

export async function POST(request: Request) {
  try {
    const { resume, coverLetter, instruction, target } = await request.json();

    const documentType: "resume" | "cover-letter" | "both" = target || "both";

    const raw = await askClaude(
      buildChatRefinementPrompt(
        JSON.stringify(resume),
        JSON.stringify(coverLetter),
        instruction,
        documentType
      )
    );

    const parsed = JSON.parse(cleanJsonResponse(raw));

    if (documentType === "both") {
      return NextResponse.json({
        resume: parsed.resume,
        coverLetter: parsed.coverLetter,
      });
    }

    if (documentType === "resume") {
      return NextResponse.json({ resume: parsed, coverLetter });
    }

    return NextResponse.json({ resume, coverLetter: parsed });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Failed to process refinement. Try again." },
      { status: 500 }
    );
  }
}
