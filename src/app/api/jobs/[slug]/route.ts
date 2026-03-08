import { NextResponse } from "next/server";
import { deleteJob, loadJob } from "@/lib/file-utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const job = await loadJob(slug);
    return NextResponse.json(job);
  } catch {
    return NextResponse.json({ error: "Job not found." }, { status: 404 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    await deleteJob(slug);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete job." }, { status: 500 });
  }
}
