import { NextResponse } from "next/server";
import { readJsonFile, writeJsonFile } from "@/lib/file-utils";
import { UserProfile, emptyProfile } from "@/lib/types";

export async function GET() {
  const profile = await readJsonFile<UserProfile>("user-profile.json", emptyProfile);
  return NextResponse.json(profile);
}

export async function POST(request: Request) {
  const profile: UserProfile = await request.json();
  await writeJsonFile("user-profile.json", profile);
  return NextResponse.json({ success: true });
}
