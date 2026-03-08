"use client";

import { useEffect, useState } from "react";
import { ResumeData, CoverLetterData, TemplateListItem } from "@/lib/types";
import { ResumeTheme, getThemeById, themes } from "@/lib/themes";
import { LetterPreview } from "@/components/LetterPreview";
import { ResumeDocument } from "@/components/ResumeDocument";
import { CoverLetterDocument } from "@/components/CoverLetterDocument";
import { AtsChecklist } from "@/components/AtsChecklist";

function getTodayFormatted(): string {
  return new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export default function JobPage() {
  const [templateList, setTemplateList] = useState<TemplateListItem[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [templatePreview, setTemplatePreview] = useState<{
    resume: ResumeData;
    coverLetter: CoverLetterData;
    themeId: string;
  } | null>(null);
  const [showTemplatePreview, setShowTemplatePreview] = useState(false);
  const [previewTab, setPreviewTab] = useState<"resume" | "cover-letter">("resume");

  const [jobDescription, setJobDescription] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [pageCount, setPageCount] = useState(1);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [coverLetter, setCoverLetter] = useState<CoverLetterData | null>(null);
  const [themeId, setThemeId] = useState("executive-navy");
  const [theme, setTheme] = useState<ResumeTheme>(themes[0]);
  const [atsChecklist, setAtsChecklist] = useState<Record<string, unknown> | null>(null);
  const [generating, setGenerating] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatTarget, setChatTarget] = useState<"resume" | "cover-letter" | "both">("both");
  const [chatLoading, setChatLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"resume" | "cover-letter">("resume");
  const [inputCollapsed, setInputCollapsed] = useState(false);

  useEffect(() => {
    fetch("/api/template")
      .then((r) => r.json())
      .then((data) => {
        const list: TemplateListItem[] = Array.isArray(data) ? data : [];
        setTemplateList(list);
        if (list.length > 0) {
          setSelectedTemplateId(list[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const loadTemplatePreview = async (id: string) => {
    if (!id) {
      setTemplatePreview(null);
      return;
    }
    try {
      const res = await fetch(`/api/template/${id}`);
      const data = await res.json();
      if (!data.error) {
        setTemplatePreview({
          resume: data.resume,
          coverLetter: data.coverLetter,
          themeId: data.themeId,
        });
      }
    } catch {
      setTemplatePreview(null);
    }
  };

  const handleTemplateChange = (id: string) => {
    setSelectedTemplateId(id);
    setTemplatePreview(null);
    setShowTemplatePreview(false);
  };

  const togglePreview = async () => {
    if (showTemplatePreview) {
      setShowTemplatePreview(false);
      return;
    }
    if (!templatePreview && selectedTemplateId) {
      await loadTemplatePreview(selectedTemplateId);
    }
    setShowTemplatePreview(true);
  };

  const generate = async () => {
    if (!jobDescription.trim()) {
      setStatus("Please paste a job description first.");
      return;
    }
    if (!selectedTemplateId) {
      setStatus("Please select a base template first.");
      return;
    }
    setGenerating(true);
    setStatus(null);
    setChatMessages([]);
    setAtsChecklist(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "job",
          jobDescription,
          pageCount,
          templateId: selectedTemplateId,
        }),
      });
      const data = await res.json();
      if (data.error) {
        setStatus(data.error);
      } else {
        setResume(data.resume);
        setCoverLetter({ ...data.coverLetter, date: getTodayFormatted() });
        setThemeId(data.themeId);
        setTheme(getThemeById(data.themeId));
        setAtsChecklist(data.atsChecklist);
        setStatus("Resume and cover letter generated!");
        setInputCollapsed(true);
      }
    } catch {
      setStatus("Generation failed. Check your API key and try again.");
    }
    setGenerating(false);
  };

  const sendChat = async () => {
    if (!chatInput.trim() || !resume) return;
    const instruction = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", text: instruction }]);
    setChatLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, coverLetter, instruction, target: chatTarget }),
      });
      const data = await res.json();
      if (data.error) {
        setChatMessages((prev) => [...prev, { role: "assistant", text: `Error: ${data.error}` }]);
      } else {
        setResume(data.resume);
        setCoverLetter(data.coverLetter);
        setChatMessages((prev) => [...prev, { role: "assistant", text: "Updated! Check the preview." }]);
      }
    } catch {
      setChatMessages((prev) => [...prev, { role: "assistant", text: "Failed to process. Try again." }]);
    }
    setChatLoading(false);
  };

  const saveJob = async () => {
    if (!resume) return;
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: jobTitle || "Untitled Position",
          company: company || "Unknown Company",
          jobDescription,
          resume,
          coverLetter,
          themeId,
          theme,
          atsChecklist,
        }),
      });
      const data = await res.json();
      if (data.error) {
        setStatus(data.error);
      } else {
        setStatus(`Saved! "${jobTitle || "Untitled"}" at ${company || "Unknown"}`);
      }
    } catch {
      setStatus("Failed to save.");
    }
    setSaving(false);
  };

  const selectedTemplateMeta = templateList.find((t) => t.id === selectedTemplateId);

  return (
    <div className="space-y-3 pb-8">
      {/* Job Input - collapsible after generation */}
      <div className="bg-card rounded-xl border border-border">
        <button
          onClick={() => setInputCollapsed(!inputCollapsed)}
          className="w-full flex items-center justify-between p-4 text-left"
        >
          <h1 className="text-lg font-bold">
            {jobTitle && company ? `${jobTitle} — ${company}` : "Tailor for a Job"}
          </h1>
          <span className="text-muted text-sm">{inputCollapsed ? "Show" : "Hide"} Input</span>
        </button>

        {!inputCollapsed && (
          <div className="px-4 pb-4 space-y-3">
            {/* Template Selector */}
            <div className="bg-gray-50 rounded-lg p-3 border border-border/50">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-xs font-semibold text-muted uppercase tracking-wide shrink-0">
                    Base Template
                  </span>
                  {templateList.length === 0 ? (
                    <span className="text-sm text-red-500">
                      No templates found.{" "}
                      <a href="/template" className="underline hover:text-red-700">Create one first</a>.
                    </span>
                  ) : (
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => handleTemplateChange(e.target.value)}
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
                    >
                      {templateList.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({getThemeById(t.themeId).name})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                {selectedTemplateId && (
                  <button
                    onClick={togglePreview}
                    className="px-3 py-1 text-xs border border-border rounded-md hover:bg-white transition-colors shrink-0"
                  >
                    {showTemplatePreview ? "Hide Preview" : "Preview Template"}
                  </button>
                )}
              </div>

              {showTemplatePreview && templatePreview && (
                <div className="mt-3 border-t border-border/50 pt-3">
                  <div className="flex gap-2 mb-2">
                    <button
                      onClick={() => setPreviewTab("resume")}
                      className={`text-xs px-2 py-1 rounded-md transition-colors ${
                        previewTab === "resume"
                          ? "bg-primary text-white"
                          : "bg-white text-foreground hover:bg-gray-100"
                      }`}
                    >
                      Resume
                    </button>
                    <button
                      onClick={() => setPreviewTab("cover-letter")}
                      className={`text-xs px-2 py-1 rounded-md transition-colors ${
                        previewTab === "cover-letter"
                          ? "bg-primary text-white"
                          : "bg-white text-foreground hover:bg-gray-100"
                      }`}
                    >
                      Cover Letter
                    </button>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto rounded-lg border border-border bg-white">
                    {previewTab === "resume" ? (
                      <LetterPreview
                        theme={getThemeById(templatePreview.themeId)}
                        label="Template Resume"
                      >
                        <ResumeDocument
                          data={templatePreview.resume}
                          theme={getThemeById(templatePreview.themeId)}
                        />
                      </LetterPreview>
                    ) : (
                      <LetterPreview
                        theme={getThemeById(templatePreview.themeId)}
                        label="Template Cover Letter"
                      >
                        <CoverLetterDocument
                          data={templatePreview.coverLetter}
                          theme={getThemeById(templatePreview.themeId)}
                        />
                      </LetterPreview>
                    )}
                  </div>
                </div>
              )}

              {showTemplatePreview && !templatePreview && selectedTemplateId && (
                <div className="mt-3 text-sm text-muted text-center py-4">
                  Loading template preview...
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-muted">Job Title</span>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-muted">Company</span>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-muted">Resume Pages</span>
                <select
                  value={pageCount}
                  onChange={(e) => setPageCount(Number(e.target.value))}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n} page{n > 1 ? "s" : ""}</option>
                  ))}
                </select>
              </label>
              <div className="flex items-end">
                <button
                  onClick={generate}
                  disabled={generating || !selectedTemplateId}
                  className="w-full px-4 py-1.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover disabled:opacity-50 transition-colors"
                >
                  {generating ? "Generating..." : "Generate"}
                </button>
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-muted">Job Description</span>
              <textarea
                rows={5}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="mt-1 w-full px-2.5 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-y font-mono"
              />
            </label>

            {selectedTemplateMeta && (
              <p className="text-xs text-muted">
                Using template: <strong>{selectedTemplateMeta.name}</strong> ({getThemeById(selectedTemplateMeta.themeId).name})
              </p>
            )}
          </div>
        )}
      </div>

      {generating && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-blue-800 text-sm">
          Generating tailored resume and cover letter... This may take a minute.
        </div>
      )}

      {status && (
        <p className={`text-sm ${status.includes("Generated") || status.includes("generated") || status.includes("Saved") ? "text-success" : "text-danger"}`}>
          {status}
        </p>
      )}

      {atsChecklist && <AtsChecklist data={atsChecklist} />}

      {resume && coverLetter && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Preview */}
          <div className="xl:col-span-2 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setActiveTab("resume")}
                  className={`px-4 py-1.5 text-sm font-medium ${activeTab === "resume" ? "bg-primary text-white" : "hover:bg-gray-50"}`}
                >
                  Resume
                </button>
                <button
                  onClick={() => setActiveTab("cover-letter")}
                  className={`px-4 py-1.5 text-sm font-medium ${activeTab === "cover-letter" ? "bg-primary text-white" : "hover:bg-gray-50"}`}
                >
                  Cover Letter
                </button>
              </div>
              <button
                onClick={saveJob}
                disabled={saving}
                className="ml-auto px-4 py-1.5 text-sm bg-foreground text-white rounded-lg font-medium hover:opacity-80 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save for This Job"}
              </button>
            </div>

            {activeTab === "resume" ? (
              <LetterPreview theme={theme} label="Resume">
                <ResumeDocument data={resume} theme={theme} />
              </LetterPreview>
            ) : (
              <LetterPreview theme={theme} label="Cover Letter">
                <CoverLetterDocument data={coverLetter} theme={theme} />
              </LetterPreview>
            )}
          </div>

          {/* Chat */}
          <div className="bg-card rounded-xl border border-border flex flex-col h-[600px] sticky top-16">
            <div className="p-3 border-b border-border">
              <h3 className="font-semibold text-sm">Refine with Chat</h3>
              <div className="flex gap-2 mt-2">
                {(["both", "resume", "cover-letter"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setChatTarget(t)}
                    className={`text-xs px-2 py-1 rounded-md transition-colors ${
                      chatTarget === t ? "bg-primary text-white" : "bg-gray-100 text-foreground hover:bg-gray-200"
                    }`}
                  >
                    {t === "both" ? "Both" : t === "resume" ? "Resume" : "Cover Letter"}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {chatMessages.length === 0 && (
                <p className="text-xs text-muted text-center mt-6">
                  Ask me to make changes to your resume or cover letter.
                </p>
              )}
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`text-sm p-2.5 rounded-lg ${
                    msg.role === "user" ? "bg-primary/10 text-foreground ml-6" : "bg-gray-100 text-foreground mr-6"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {chatLoading && <div className="text-sm text-muted text-center py-2">Thinking...</div>}
            </div>
            <div className="p-3 border-t border-border">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendChat()}
                  className="flex-1 px-3 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <button
                  onClick={sendChat}
                  disabled={chatLoading || !chatInput.trim()}
                  className="px-3 py-1.5 text-sm bg-primary text-white rounded-lg font-medium hover:bg-primary-hover disabled:opacity-50"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
