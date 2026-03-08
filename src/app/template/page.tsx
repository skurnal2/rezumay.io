"use client";

import { useEffect, useState, useCallback } from "react";
import { ResumeData, CoverLetterData, TemplateListItem } from "@/lib/types";
import { ResumeTheme, themes, getThemeById } from "@/lib/themes";
import { LetterPreview } from "@/components/LetterPreview";
import { ResumeDocument } from "@/components/ResumeDocument";
import { CoverLetterDocument } from "@/components/CoverLetterDocument";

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

export default function TemplatePage() {
  const [templateList, setTemplateList] = useState<TemplateListItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [templateName, setTemplateName] = useState("");
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [coverLetter, setCoverLetter] = useState<CoverLetterData | null>(null);
  const [themeId, setThemeId] = useState<string>("executive-navy");
  const [theme, setTheme] = useState<ResumeTheme>(themes[0]);
  const [pageCount, setPageCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"resume" | "cover-letter">("resume");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatTarget, setChatTarget] = useState<"resume" | "cover-letter" | "both">("both");
  const [chatLoading, setChatLoading] = useState(false);
  const [showDatePrompt, setShowDatePrompt] = useState(false);
  const [savedDate, setSavedDate] = useState("");
  const [editingName, setEditingName] = useState(false);

  const fetchTemplateList = useCallback(async () => {
    try {
      const res = await fetch("/api/template");
      const data = await res.json();
      setTemplateList(Array.isArray(data) ? data : []);
    } catch {
      setTemplateList([]);
    }
  }, []);

  const loadTemplate = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/template/${id}`);
      const data = await res.json();
      if (data.error) return;
      setSelectedId(data.id);
      setTemplateName(data.name);
      setResume(data.resume);
      setCoverLetter(data.coverLetter);
      setThemeId(data.themeId || "executive-navy");
      setTheme(getThemeById(data.themeId || "executive-navy"));
      setChatMessages([]);
      setStatus(null);

      const today = getTodayFormatted();
      if (data.coverLetter?.date && data.coverLetter.date !== today) {
        setSavedDate(data.coverLetter.date);
        setShowDatePrompt(true);
      } else {
        setShowDatePrompt(false);
      }
    } catch {
      setStatus("Failed to load template.");
    }
  }, []);

  useEffect(() => {
    fetchTemplateList().then(() => setLoading(false));
  }, [fetchTemplateList]);

  useEffect(() => {
    setTheme(getThemeById(themeId));
  }, [themeId]);

  const handleDateChoice = (useToday: boolean) => {
    if (useToday && coverLetter) {
      setCoverLetter({ ...coverLetter, date: getTodayFormatted() });
    }
    setShowDatePrompt(false);
  };

  const startNew = () => {
    setSelectedId(null);
    setTemplateName("");
    setResume(null);
    setCoverLetter(null);
    setThemeId("executive-navy");
    setTheme(getThemeById("executive-navy"));
    setChatMessages([]);
    setStatus(null);
    setShowDatePrompt(false);
  };

  const generate = async () => {
    setGenerating(true);
    setStatus(null);
    setChatMessages([]);
    setShowDatePrompt(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "template", pageCount }),
      });
      const data = await res.json();
      if (data.error) {
        setStatus(data.error);
      } else {
        setResume(data.resume);
        const today = getTodayFormatted();
        setCoverLetter({ ...data.coverLetter, date: today });
        setThemeId(data.themeId);
        setTheme(getThemeById(data.themeId));
        if (!templateName) {
          setTemplateName(data.suggestedName || "Untitled Template");
        }
        setSelectedId(null);
        setStatus("Templates generated! Review and save them below.");
      }
    } catch {
      setStatus("Failed to generate templates. Check your API key.");
    }
    setGenerating(false);
  };

  const save = async () => {
    if (!resume || !coverLetter) return;
    setSaving(true);
    setStatus(null);
    try {
      const payload: Record<string, unknown> = {
        themeId,
        resume,
        coverLetter,
        name: templateName || "Untitled Template",
      };
      if (selectedId) payload.id = selectedId;

      const res = await fetch("/api/template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.error) {
        setStatus(data.error);
      } else {
        setSelectedId(data.id);
        setTemplateName(data.name);
        setStatus("Template saved!");
        await fetchTemplateList();
      }
    } catch {
      setStatus("Failed to save template.");
    }
    setSaving(false);
  };

  const deleteTemplate = async () => {
    if (!selectedId) return;
    if (!confirm("Delete this template permanently?")) return;
    setDeleting(true);
    try {
      await fetch(`/api/template?id=${selectedId}`, { method: "DELETE" });
      startNew();
      await fetchTemplateList();
      setStatus("Template deleted.");
    } catch {
      setStatus("Failed to delete.");
    }
    setDeleting(false);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted">Loading templates...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-12">
      {/* Template List */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">
            Saved Templates ({templateList.length})
          </h2>
          <button
            onClick={startNew}
            className="px-3 py-1 text-xs bg-primary text-white rounded-md font-medium hover:bg-primary-hover transition-colors"
          >
            + New Template
          </button>
        </div>
        {templateList.length === 0 ? (
          <p className="text-sm text-muted">No templates saved yet. Generate one below.</p>
        ) : (
          <div className="flex gap-2 flex-wrap">
            {templateList.map((t) => (
              <button
                key={t.id}
                onClick={() => loadTemplate(t.id)}
                className={`px-3 py-2 rounded-lg border text-left text-sm transition-all ${
                  selectedId === t.id
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border hover:border-primary/40 hover:shadow-sm"
                }`}
              >
                <span className="font-medium block">{t.name}</span>
                <span className="text-xs text-muted block mt-0.5">
                  {new Date(t.createdAt).toLocaleDateString()}
                  {" · "}
                  <span
                    className="inline-block w-2 h-2 rounded-full align-middle"
                    style={{ backgroundColor: getThemeById(t.themeId).colors.primary }}
                  />
                  {" " + getThemeById(t.themeId).name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Top Controls */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {editingName ? (
              <input
                autoFocus
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                onBlur={() => setEditingName(false)}
                onKeyDown={(e) => e.key === "Enter" && setEditingName(false)}
                className="text-xl font-bold bg-transparent border-b-2 border-primary outline-none min-w-0"
              />
            ) : (
              <h1
                className="text-xl font-bold cursor-pointer hover:text-primary transition-colors truncate"
                onClick={() => setEditingName(true)}
                title="Click to rename"
              >
                {templateName || "New Template"}
              </h1>
            )}
            {selectedId && (
              <span className="text-xs text-muted bg-gray-100 px-2 py-0.5 rounded-full shrink-0">
                Editing
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted">Pages:</span>
              <select
                value={pageCount}
                onChange={(e) => setPageCount(Number(e.target.value))}
                className="px-2 py-1 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <button
              onClick={generate}
              disabled={generating}
              className="px-4 py-1.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover disabled:opacity-50 transition-colors"
            >
              {generating ? "Generating..." : "Generate from Profile"}
            </button>
            {resume && (
              <>
                <button
                  onClick={save}
                  disabled={saving}
                  className="px-4 py-1.5 bg-foreground text-white rounded-lg text-sm font-medium hover:opacity-80 disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : selectedId ? "Update Template" : "Save as New"}
                </button>
                {selectedId && (
                  <button
                    onClick={deleteTemplate}
                    disabled={deleting}
                    className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition-colors"
                  >
                    {deleting ? "..." : "Delete"}
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {resume && (
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className="text-sm font-medium text-muted">Theme:</span>
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setThemeId(t.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium border transition-all ${
                  themeId === t.id ? "ring-2 ring-offset-1" : "hover:shadow-md"
                }`}
                style={{
                  borderColor: t.colors.primary,
                  backgroundColor: themeId === t.id ? t.colors.primaryLight : "white",
                  color: t.colors.primary,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: t.colors.primary,
                    marginRight: 4,
                    verticalAlign: "middle",
                  }}
                />
                {t.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {showDatePrompt && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center justify-between gap-3 flex-wrap">
          <p className="text-sm text-amber-800">
            Cover letter date is set to <strong>{savedDate}</strong>. Update to today&apos;s date?
          </p>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => handleDateChoice(true)}
              className="px-3 py-1 text-xs bg-primary text-white rounded-md hover:bg-primary-hover transition-colors"
            >
              Use Today ({getTodayFormatted()})
            </button>
            <button
              onClick={() => handleDateChoice(false)}
              className="px-3 py-1 text-xs bg-gray-200 text-foreground rounded-md hover:bg-gray-300 transition-colors"
            >
              Keep {savedDate}
            </button>
          </div>
        </div>
      )}

      {generating && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-blue-800 text-sm">
          Generating templates from your profile... This may take a minute.
        </div>
      )}

      {status && (
        <p className={`text-sm ${status.includes("saved") || status.includes("Saved") || status.includes("generated") || status.includes("deleted") || status.includes("Deleted") ? "text-success" : "text-danger"}`}>
          {status}
        </p>
      )}

      {!resume && !generating && (
        <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3">
          <p className="text-muted">
            {templateList.length > 0
              ? "Select a template above to view or edit it, or create a new one."
              : "No templates yet."}
          </p>
          <p className="text-sm text-muted">
            Fill out your profile first, then click &quot;Generate from Profile&quot; to
            create your base resume and cover letter.
          </p>
        </div>
      )}

      {resume && coverLetter && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Preview */}
          <div className="xl:col-span-2 space-y-3">
            <div className="flex border border-border rounded-lg overflow-hidden w-fit">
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
          <div className="bg-card rounded-xl border border-border flex flex-col h-[600px]">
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
                  Ask me to make changes to your templates.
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
