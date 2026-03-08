import { NextResponse } from "next/server";
import { readJsonFile } from "@/lib/file-utils";
import { TemplateStore } from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const raw = await readJsonFile<TemplateStore[] | null>("templates.json", null);
  const templates: TemplateStore[] = Array.isArray(raw) ? raw : [];
  const template = templates.find((t) => t.id === id);
  if (!template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }
  return NextResponse.json(template);
}
