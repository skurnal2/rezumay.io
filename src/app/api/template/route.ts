import { NextResponse } from "next/server";
import { readJsonFile, writeJsonFile } from "@/lib/file-utils";
import { TemplateStore, TemplateListItem } from "@/lib/types";

function generateId(): string {
  return `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function readAllTemplates(): Promise<TemplateStore[]> {
  const raw = await readJsonFile<TemplateStore[] | Record<string, unknown> | null>(
    "templates.json",
    null
  );
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  const legacy = raw as Record<string, unknown>;
  if (legacy.resume) {
    const migrated: TemplateStore = {
      id: generateId(),
      name: (legacy.resume as Record<string, string>)?.designation || "My Resume",
      themeId: (legacy.themeId as string) || "executive-navy",
      resume: legacy.resume as TemplateStore["resume"],
      coverLetter: legacy.coverLetter as TemplateStore["coverLetter"],
      createdAt: new Date().toISOString(),
    };
    await writeJsonFile("templates.json", [migrated]);
    return [migrated];
  }
  return [];
}

export async function GET() {
  const templates = await readAllTemplates();
  const list: TemplateListItem[] = templates.map((t) => ({
    id: t.id,
    name: t.name,
    themeId: t.themeId,
    createdAt: t.createdAt,
  }));
  return NextResponse.json(list);
}

export async function POST(request: Request) {
  const body = await request.json();
  const templates = await readAllTemplates();

  if (body.id) {
    const idx = templates.findIndex((t) => t.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }
    templates[idx] = {
      ...templates[idx],
      name: body.name ?? templates[idx].name,
      themeId: body.themeId ?? templates[idx].themeId,
      resume: body.resume ?? templates[idx].resume,
      coverLetter: body.coverLetter ?? templates[idx].coverLetter,
    };
    await writeJsonFile("templates.json", templates);
    return NextResponse.json(templates[idx]);
  }

  const newTemplate: TemplateStore = {
    id: generateId(),
    name: body.name || "Untitled Template",
    themeId: body.themeId || "executive-navy",
    resume: body.resume,
    coverLetter: body.coverLetter,
    createdAt: new Date().toISOString(),
  };
  templates.push(newTemplate);
  await writeJsonFile("templates.json", templates);
  return NextResponse.json(newTemplate);
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing template id" }, { status: 400 });
  }
  const templates = await readAllTemplates();
  const filtered = templates.filter((t) => t.id !== id);
  if (filtered.length === templates.length) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }
  await writeJsonFile("templates.json", filtered);
  return NextResponse.json({ success: true });
}
