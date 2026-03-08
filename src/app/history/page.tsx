"use client";

import { useEffect, useState } from "react";
import { ResumeData, CoverLetterData } from "@/lib/types";
import { ResumeTheme, getThemeById, themes } from "@/lib/themes";
import { AtsChecklist } from "@/components/AtsChecklist";
import { LetterPreview } from "@/components/LetterPreview";
import { ResumeDocument } from "@/components/ResumeDocument";
import { CoverLetterDocument } from "@/components/CoverLetterDocument";

const PAGE_SIZE = 12;

interface JobEntry {
  slug: string;
  jobTitle: string;
  company: string;
  themeId?: string;
  theme?: ResumeTheme;
  createdAt: string;
}

interface JobDetail {
  jobInfo: string;
  resume: ResumeData;
  coverLetter: CoverLetterData;
  atsChecklist: Record<string, unknown> | null;
  meta: {
    jobTitle: string;
    company: string;
    themeId?: string;
    theme?: ResumeTheme;
    createdAt: string;
  };
}

export default function HistoryPage() {
  const [jobs, setJobs] = useState<JobEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selected, setSelected] = useState<JobDetail | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"resume" | "cover-letter" | "job-info" | "ats">(
    "resume"
  );

  useEffect(() => {
    void loadJobsPage(0, false);
  }, []);

  const loadJobsPage = async (offset: number, append: boolean) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch(`/api/jobs?limit=${PAGE_SIZE}&offset=${offset}`);
      const data = (await res.json()) as {
        jobs: JobEntry[];
        hasMore: boolean;
        nextOffset: number | null;
      };

      setJobs((current) => (append ? [...current, ...data.jobs] : data.jobs));
      setHasMore(data.hasMore);
      setNextOffset(data.nextOffset);
    } catch {
      if (!append) {
        setJobs([]);
      }
      setHasMore(false);
      setNextOffset(null);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadJob = async (slug: string) => {
    setSelectedSlug(slug);
    setLoadingDetail(true);
    setActiveTab("resume");
    try {
      const res = await fetch(`/api/jobs/${slug}`);
      const data = await res.json();
      setSelected(data);
    } catch {
      setSelected(null);
    }
    setLoadingDetail(false);
  };

  const deleteSavedJob = async (slug: string) => {
    const job = jobs.find((entry) => entry.slug === slug);
    const label = job ? `${job.jobTitle} at ${job.company}` : "this application";
    if (!window.confirm(`Delete ${label} from saved history?`)) {
      return;
    }

    setDeletingSlug(slug);
    try {
      const res = await fetch(`/api/jobs/${slug}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Failed to delete");
      }

      setJobs((current) => current.filter((entry) => entry.slug !== slug));
      if (selectedSlug === slug) {
        setSelected(null);
        setSelectedSlug(null);
      }
      setNextOffset((current) => (current === null ? null : Math.max(0, current - 1)));
    } finally {
      setDeletingSlug(null);
    }
  };

  const getTheme = (entry?: { themeId?: string; theme?: ResumeTheme }): ResumeTheme => {
    return entry?.theme ?? getThemeById(entry?.themeId || themes[0].id);
  };

  const tabs = selected?.atsChecklist
    ? (["resume", "cover-letter", "job-info", "ats"] as const)
    : (["resume", "cover-letter", "job-info"] as const);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted">Loading saved jobs...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <h1 className="text-2xl font-bold">Application History</h1>

      {jobs.length === 0 && (
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <p className="text-muted">
            No saved applications yet. Go to &quot;Job Tailor&quot; to generate and save
            tailored resumes.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job list */}
        {jobs.length > 0 && (
          <div className="space-y-2 max-h-[80vh] overflow-y-auto">
            {jobs.map((job) => (
              <div
                key={job.slug}
                className={`flex items-start gap-2 rounded-lg border p-2 transition-colors ${
                  selectedSlug === job.slug
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:bg-gray-50"
                }`}
              >
                <button
                  onClick={() => loadJob(job.slug)}
                  className="flex-1 text-left rounded-md p-2"
                >
                  <p className="font-medium text-sm">{job.jobTitle}</p>
                  <p className="text-xs text-muted">{job.company}</p>
                  <p className="text-xs text-muted mt-1">
                    {new Date(job.createdAt).toLocaleDateString()}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => deleteSavedJob(job.slug)}
                  disabled={deletingSlug === job.slug}
                  className="rounded-md px-2 py-1 text-xs font-medium text-danger hover:bg-red-50 disabled:opacity-50"
                  aria-label={`Delete ${job.jobTitle} at ${job.company}`}
                >
                  {deletingSlug === job.slug ? "Deleting..." : "Delete"}
                </button>
              </div>
            ))}
            {hasMore && nextOffset !== null && (
              <button
                type="button"
                onClick={() => loadJobsPage(nextOffset, true)}
                disabled={loadingMore}
                className="w-full rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            )}
          </div>
        )}

        {/* Detail view */}
        <div className={jobs.length > 0 ? "lg:col-span-2" : "lg:col-span-3"}>
          {loadingDetail && (
            <div className="flex items-center justify-center h-64">
              <p className="text-muted">Loading...</p>
            </div>
          )}
          {!loadingDetail && selected && (
            <div className="space-y-4">
              <h2 className="font-semibold text-lg">
                {selected.meta.jobTitle} at {selected.meta.company}
              </h2>
              <div className="flex border border-border rounded-lg overflow-hidden w-fit">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-sm font-medium ${
                      activeTab === tab
                        ? "bg-primary text-white"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    {tab === "resume"
                      ? "Resume"
                      : tab === "cover-letter"
                      ? "Cover Letter"
                      : tab === "ats"
                      ? "ATS"
                      : "Job Description"}
                  </button>
                ))}
              </div>
              {activeTab === "job-info" ? (
                <div className="bg-card border border-border rounded-lg p-6">
                  <pre className="whitespace-pre-wrap text-sm font-mono">
                    {selected.jobInfo}
                  </pre>
                </div>
              ) : activeTab === "ats" ? (
                selected.atsChecklist ? (
                  <AtsChecklist data={selected.atsChecklist} defaultExpanded />
                ) : null
              ) : activeTab === "resume" ? (
                <LetterPreview theme={getTheme(selected.meta)} label="Resume">
                  <ResumeDocument data={selected.resume} theme={getTheme(selected.meta)} />
                </LetterPreview>
              ) : (
                <LetterPreview theme={getTheme(selected.meta)} label="Cover Letter">
                  <CoverLetterDocument
                    data={selected.coverLetter}
                    theme={getTheme(selected.meta)}
                  />
                </LetterPreview>
              )}
            </div>
          )}
          {!loadingDetail && !selected && jobs.length > 0 && (
            <div className="flex items-center justify-center h-64 text-muted">
              Select a job to view its resume and cover letter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
