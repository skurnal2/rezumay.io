"use client";

import { useState } from "react";

interface AtsChecklistProps {
  data: Record<string, unknown>;
  defaultExpanded?: boolean;
}

export function AtsChecklist({ data, defaultExpanded = false }: AtsChecklistProps) {
  const score = (data.score as number) ?? 0;
  const keywordsFound = (data.keywordsFound as string[]) ?? [];
  const keywordsMissing = (data.keywordsMissing as string[]) ?? [];
  const headingsOk = data.headingsOk as boolean;
  const singleColumn = data.singleColumn as boolean;
  const actionVerbs = data.actionVerbs as boolean;
  const quantifiedAchievements = (data.quantifiedAchievements as number) ?? 0;
  const suggestions = (data.suggestions as string[]) ?? [];
  const [expanded, setExpanded] = useState(defaultExpanded);

  const scoreColor =
    score >= 80 ? "text-success" : score >= 60 ? "text-yellow-600" : "text-danger";

  return (
    <div className="bg-card rounded-xl border border-border p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">ATS Score</h3>
          <p className="text-xs text-muted">Expand to review keyword and formatting details.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xl font-bold ${scoreColor}`}>{score}/100</span>
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className="rounded-md border border-border px-3 py-1 text-xs font-medium hover:bg-gray-50"
            aria-expanded={expanded}
          >
            {expanded ? "Hide details" : "Show details"}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4 border-t border-border pt-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <CheckItem ok={headingsOk} label="Standard section headings used" />
              <CheckItem ok={singleColumn} label="Single-column layout" />
              <CheckItem ok={actionVerbs} label="Bullets start with action verbs" />
              <CheckItem
                ok={quantifiedAchievements > 0}
                label={`${quantifiedAchievements} quantified achievements found`}
              />
            </div>

            <div className="space-y-2">
              <div>
                <p className="text-sm font-medium text-success">
                  Keywords matched ({keywordsFound.length}):
                </p>
                <p className="mt-1 text-xs text-muted">
                  {keywordsFound.length > 0 ? keywordsFound.join(", ") : "None detected"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-danger">
                  Keywords missing ({keywordsMissing.length}):
                </p>
                <p className="mt-1 text-xs text-muted">
                  {keywordsMissing.length > 0
                    ? keywordsMissing.join(", ")
                    : "All key terms covered!"}
                </p>
              </div>
            </div>
          </div>

          {suggestions.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-medium">Suggestions:</p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
                {suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CheckItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={ok ? "text-success" : "text-danger"}>
        {ok ? "\u2713" : "\u2717"}
      </span>
      <span>{label}</span>
    </div>
  );
}
