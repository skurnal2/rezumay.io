import { NextResponse } from "next/server";
import { askClaude } from "@/lib/claude";
import { readJsonFile } from "@/lib/file-utils";
import { UserProfile, emptyProfile, TemplateStore } from "@/lib/types";
import { getRandomTheme } from "@/lib/themes";
import {
  buildTemplatePrompt,
  buildJobTailoredPrompt,
  buildAtsChecklistPrompt,
} from "@/lib/prompts";

function cleanJsonResponse(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
  else if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
  if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
  return cleaned.trim();
}

function deriveTemplateName(resume: { designation?: string; name?: string }): string {
  if (resume.designation) return resume.designation;
  if (resume.name) return `${resume.name}'s Resume`;
  return "Untitled Template";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type } = body;

    if (type === "template") {
      const { pageCount: templatePageCount } = body;
      const profile = await readJsonFile<UserProfile>("user-profile.json", emptyProfile);
      const theme = getRandomTheme();

      const raw = await askClaude(buildTemplatePrompt(profile, templatePageCount || 1));
      const parsed = JSON.parse(cleanJsonResponse(raw));
      const name = deriveTemplateName(parsed.resume);

      return NextResponse.json({
        themeId: theme.id,
        resume: parsed.resume,
        coverLetter: parsed.coverLetter,
        suggestedName: name,
      });
    }

    if (type === "job") {
      const { jobDescription, pageCount, templateId } = body;

      let template: TemplateStore | null = null;

      if (templateId) {
        const all = await readJsonFile<TemplateStore[] | null>("templates.json", null);
        const templates: TemplateStore[] = Array.isArray(all) ? all : [];
        template = templates.find((t) => t.id === templateId) || null;
      }

      if (!template) {
        const all = await readJsonFile<TemplateStore[] | null>("templates.json", null);
        const templates: TemplateStore[] = Array.isArray(all) ? all : [];
        template = templates[0] || null;
      }

      if (!template) {
        return NextResponse.json(
          { error: "No resume template found. Please generate a template first." },
          { status: 400 }
        );
      }

      const raw = await askClaude(
        buildJobTailoredPrompt(
          JSON.stringify(template.resume),
          JSON.stringify(template.coverLetter),
          jobDescription,
          pageCount || 1
        )
      );
      const parsed = JSON.parse(cleanJsonResponse(raw));

      let atsChecklist = null;
      try {
        const checklistRaw = await askClaude(
          buildAtsChecklistPrompt(JSON.stringify(parsed.resume), jobDescription)
        );
        atsChecklist = JSON.parse(cleanJsonResponse(checklistRaw));
      } catch {
        // ATS checklist is best-effort
      }

      return NextResponse.json({
        themeId: template.themeId,
        resume: parsed.resume,
        coverLetter: parsed.coverLetter,
        atsChecklist,
      });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Failed to generate content. Check your API key and try again." },
      { status: 500 }
    );
  }
}
