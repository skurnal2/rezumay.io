import fs from "fs/promises";
import path from "path";
import type { ResumeTheme } from "./themes";

const DATA_DIR = path.join(process.cwd(), "data");
const JOBS_DIR = path.join(DATA_DIR, "jobs");

export interface SavedJobMeta {
  jobTitle: string;
  company: string;
  themeId: string;
  theme?: ResumeTheme;
  createdAt: string;
}

export interface SavedJobEntry extends SavedJobMeta {
  slug: string;
}

export interface SavedJobDetail {
  jobInfo: string;
  resume: unknown;
  coverLetter: unknown;
  atsChecklist: Record<string, unknown> | null;
  meta: SavedJobMeta;
}

export async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function ensureJobsDir() {
  await fs.mkdir(JOBS_DIR, { recursive: true });
}

export async function readJsonFile<T>(filename: string, fallback: T): Promise<T> {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  try {
    const content = await fs.readFile(filePath, "utf-8");
    return JSON.parse(content) as T;
  } catch {
    return fallback;
  }
}

export async function writeJsonFile(filename: string, data: unknown) {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export async function saveJob(
  slug: string,
  jobInfo: string,
  resume: unknown,
  coverLetter: unknown,
  meta: {
    jobTitle: string;
    company: string;
    themeId: string;
    theme?: ResumeTheme;
    atsChecklist?: Record<string, unknown> | null;
  }
) {
  await ensureJobsDir();
  const jobDir = path.join(JOBS_DIR, slug);
  await fs.mkdir(jobDir, { recursive: true });
  const { atsChecklist, ...metaToSave } = meta;
  await Promise.all([
    fs.writeFile(path.join(jobDir, "job-info.txt"), jobInfo, "utf-8"),
    fs.writeFile(path.join(jobDir, "resume.json"), JSON.stringify(resume, null, 2), "utf-8"),
    fs.writeFile(path.join(jobDir, "cover-letter.json"), JSON.stringify(coverLetter, null, 2), "utf-8"),
    fs.writeFile(
      path.join(jobDir, "ats-checklist.json"),
      JSON.stringify(atsChecklist ?? null, null, 2),
      "utf-8"
    ),
    fs.writeFile(
      path.join(jobDir, "meta.json"),
      JSON.stringify({ ...metaToSave, createdAt: new Date().toISOString() }, null, 2),
      "utf-8"
    ),
  ]);
}

export async function loadJob(slug: string): Promise<SavedJobDetail> {
  const jobDir = path.join(JOBS_DIR, slug);
  const [jobInfo, resumeRaw, coverLetterRaw, metaRaw, atsChecklistRaw] = await Promise.all([
    fs.readFile(path.join(jobDir, "job-info.txt"), "utf-8"),
    fs.readFile(path.join(jobDir, "resume.json"), "utf-8"),
    fs.readFile(path.join(jobDir, "cover-letter.json"), "utf-8"),
    fs.readFile(path.join(jobDir, "meta.json"), "utf-8"),
    fs
      .readFile(path.join(jobDir, "ats-checklist.json"), "utf-8")
      .catch(() => "null"),
  ]);
  return {
    jobInfo,
    resume: JSON.parse(resumeRaw),
    coverLetter: JSON.parse(coverLetterRaw),
    atsChecklist: JSON.parse(atsChecklistRaw) as Record<string, unknown> | null,
    meta: JSON.parse(metaRaw) as SavedJobMeta,
  };
}

export async function deleteJob(slug: string) {
  const jobDir = path.join(JOBS_DIR, slug);
  await fs.rm(jobDir, { recursive: true, force: true });
}

export async function listJobs(
  options?: { limit?: number; offset?: number }
): Promise<{ jobs: SavedJobEntry[]; hasMore: boolean; nextOffset: number | null }> {
  await ensureJobsDir();
  const requestedLimit = options?.limit ?? 20;
  const requestedOffset = options?.offset ?? 0;
  const limit = Number.isFinite(requestedLimit) ? Math.max(1, requestedLimit) : 20;
  const offset = Number.isFinite(requestedOffset) ? Math.max(0, requestedOffset) : 0;

  try {
    const entries = await fs.readdir(JOBS_DIR, { withFileTypes: true });
    const directories = entries.filter((entry) => entry.isDirectory());
    const sortableEntries = await Promise.all(
      directories.map(async (entry) => {
        try {
          const metaPath = path.join(JOBS_DIR, entry.name, "meta.json");
          const stats = await fs.stat(metaPath);
          return { slug: entry.name, sortTime: stats.mtimeMs };
        } catch {
          return null;
        }
      })
    );

    const orderedEntries = sortableEntries
      .filter((entry): entry is { slug: string; sortTime: number } => entry !== null)
      .sort((a, b) => b.sortTime - a.sortTime);

    const pageEntries = orderedEntries.slice(offset, offset + limit);
    const jobs = await Promise.all(
      pageEntries.map(async ({ slug }) => {
        const metaRaw = await fs.readFile(path.join(JOBS_DIR, slug, "meta.json"), "utf-8");
        return { slug, ...(JSON.parse(metaRaw) as SavedJobMeta) };
      })
    );

    return {
      jobs,
      hasMore: offset + limit < orderedEntries.length,
      nextOffset: offset + limit < orderedEntries.length ? offset + limit : null,
    };
  } catch {
    return { jobs: [], hasMore: false, nextOffset: null };
  }
}
