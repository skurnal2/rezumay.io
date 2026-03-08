import { NextResponse } from "next/server";
import { listJobs, saveJob, slugify } from "@/lib/file-utils";
import type { ResumeTheme } from "@/lib/themes";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? "20");
  const offset = Number(searchParams.get("offset") ?? "0");
  const jobs = await listJobs({ limit, offset });
  return NextResponse.json(jobs);
}

export async function POST(request: Request) {
  try {
    const {
      jobTitle,
      company,
      jobDescription,
      resume,
      coverLetter,
      themeId,
      theme,
      atsChecklist,
    } = await request.json();

    const date = new Date().toISOString().slice(0, 10);
    const slug = slugify(`${jobTitle}-${company}-${date}`);

    await saveJob(slug, jobDescription, resume, coverLetter, {
      jobTitle,
      company,
      themeId: themeId || "executive-navy",
      theme: theme as ResumeTheme | undefined,
      atsChecklist: (atsChecklist as Record<string, unknown> | null | undefined) ?? null,
    });

    return NextResponse.json({ success: true, slug });
  } catch (error) {
    console.error("Save job error:", error);
    return NextResponse.json({ error: "Failed to save job." }, { status: 500 });
  }
}
