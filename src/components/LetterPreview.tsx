"use client";

import { useRef, useEffect, useState, useCallback, ReactNode } from "react";
import { ResumeTheme, getPageAccentStyles, GOOGLE_FONTS_URL } from "@/lib/themes";

interface LetterPreviewProps {
  children: ReactNode;
  theme: ResumeTheme;
  label: string;
}

const PAGE_WIDTH_PX = 816;
const PAGE_HEIGHT_PX = 1056;
const PAGE_PADDING = "0.6in 0.7in";
const PADDING_V_PX = 58;
const PADDING_H_PX = 67;
const CONTENT_HEIGHT_PX = PAGE_HEIGHT_PX - 2 * PADDING_V_PX;

function computePageBreaks(container: HTMLElement): number[] {
  const totalHeight = container.scrollHeight;
  if (totalHeight <= CONTENT_HEIGHT_PX) return [0];

  const containerTop = container.getBoundingClientRect().top;
  const breakPoints = new Set<number>();
  breakPoints.add(0);

  const root = container.firstElementChild as HTMLElement;
  if (!root) return [0];

  for (let i = 0; i < root.children.length; i++) {
    const child = root.children[i] as HTMLElement;
    breakPoints.add(child.getBoundingClientRect().top - containerTop);
  }

  const sections = container.querySelectorAll(".resume-section");
  sections.forEach((section) => {
    const entries = section.querySelectorAll(".resume-entry");
    entries.forEach((entry, idx) => {
      if (idx === 0) return;
      breakPoints.add(
        (entry as HTMLElement).getBoundingClientRect().top - containerTop
      );
    });
  });

  const sorted = [...breakPoints].sort((a, b) => a - b);
  const pageStarts = [0];
  let currentStart = 0;

  while (currentStart + CONTENT_HEIGHT_PX < totalHeight) {
    const pageEnd = currentStart + CONTENT_HEIGHT_PX;
    let bestBreak = pageEnd;

    for (const bp of sorted) {
      if (bp <= currentStart) continue;
      if (bp <= pageEnd) {
        bestBreak = bp;
      } else {
        break;
      }
    }

    if (bestBreak <= currentStart) {
      bestBreak = pageEnd;
    }

    pageStarts.push(bestBreak);
    currentStart = bestBreak;
  }

  return pageStarts;
}

export function LetterPreview({ children, theme, label }: LetterPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [pageBreaks, setPageBreaks] = useState<number[]>([0]);
  const [contentHtml, setContentHtml] = useState("");

  const pageCount = pageBreaks.length;

  const updateScale = useCallback(() => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.clientWidth;
      const newScale = Math.min((containerWidth - 32) / PAGE_WIDTH_PX, 1);
      setScale(newScale);
    }
  }, []);

  const updateMeasurement = useCallback(() => {
    if (!measureRef.current) return;
    const breaks = computePageBreaks(measureRef.current);
    setPageBreaks(breaks);
    setContentHtml(measureRef.current.innerHTML);
  }, []);

  useEffect(() => {
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [updateScale]);

  useEffect(() => {
    updateScale();

    const timer = setTimeout(updateMeasurement, 100);

    let fontsTimer: ReturnType<typeof setTimeout> | undefined;
    document.fonts?.ready?.then(() => {
      fontsTimer = setTimeout(updateMeasurement, 50);
    });

    const observer = measureRef.current
      ? new ResizeObserver(() => updateMeasurement())
      : null;
    if (measureRef.current && observer) {
      observer.observe(measureRef.current);
    }

    return () => {
      clearTimeout(timer);
      if (fontsTimer) clearTimeout(fontsTimer);
      observer?.disconnect();
    };
  }, [children, updateScale, updateMeasurement]);

  const accentStyles = getPageAccentStyles(
    theme.layout.pageAccent,
    theme.colors.primary
  );

  const accentCSS = Object.entries(accentStyles)
    .map(([k, v]) => `${k.replace(/([A-Z])/g, "-$1").toLowerCase()}: ${v}`)
    .join("; ");

  const openPrintWindow = () => {
    if (!contentHtml || pageBreaks.length === 0) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const contentWidth = PAGE_WIDTH_PX - 2 * PADDING_H_PX;
    const pagesHtml = pageBreaks
      .map((startY, idx) => {
        const clipH =
          idx < pageBreaks.length - 1
            ? pageBreaks[idx + 1] - startY
            : CONTENT_HEIGHT_PX;
        return `<div class="page" style="${accentCSS}">
        <div style="height: ${clipH}px; overflow: hidden;">
          <div style="transform: translateY(-${startY}px); width: ${contentWidth}px;">
            ${contentHtml}
          </div>
        </div>
      </div>`;
      })
      .join("\n");

    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${label}</title>
  <link href="${GOOGLE_FONTS_URL}" rel="stylesheet" />
  <style>
    @page { size: letter; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; }
    .page {
      width: 8.5in;
      height: 11in;
      padding: 0.6in 0.7in;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .page:last-child {
      page-break-after: auto;
      break-after: auto;
    }
  </style>
</head>
<body>
  ${pagesHtml}
</body>
</html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 600);
  };

  const totalScaledHeight =
    (PAGE_HEIGHT_PX * pageCount + (pageCount - 1) * 24) * scale + 32;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="text-sm font-semibold">
          {label} {pageCount > 1 && `(${pageCount} pages)`}
        </h3>
        <button
          onClick={openPrintWindow}
          className="px-3 py-1 text-xs bg-foreground text-white rounded-md hover:opacity-80 transition-opacity"
        >
          Print / Download PDF
        </button>
      </div>

      {/* Hidden measurer - renders React children at the correct content width */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          visibility: "hidden",
          pointerEvents: "none",
          width: `${PAGE_WIDTH_PX - 2 * PADDING_H_PX}px`,
          left: -9999,
          top: 0,
          zIndex: -1,
        }}
      >
        <div ref={measureRef}>{children}</div>
      </div>

      <div
        ref={containerRef}
        className="border border-border rounded-lg overflow-visible bg-gray-200 p-4"
        style={{ height: `${totalScaledHeight}px`, position: "relative" }}
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            width: `${PAGE_WIDTH_PX}px`,
            position: "absolute",
            top: 16,
            left: 16,
          }}
        >
          {contentHtml &&
            pageBreaks.map((startY, pageIdx) => {
              const clipH =
                pageIdx < pageBreaks.length - 1
                  ? pageBreaks[pageIdx + 1] - startY
                  : CONTENT_HEIGHT_PX;
              return (
                <div
                  key={pageIdx}
                  style={{
                    width: `${PAGE_WIDTH_PX}px`,
                    height: `${PAGE_HEIGHT_PX}px`,
                    padding: PAGE_PADDING,
                    background: "white",
                    color: "black",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
                    boxSizing: "border-box",
                    marginBottom: pageIdx < pageCount - 1 ? "24px" : 0,
                    ...accentStyles,
                  }}
                >
                  <div
                    style={{
                      height: `${clipH}px`,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        transform: `translateY(-${startY}px)`,
                      }}
                      dangerouslySetInnerHTML={{ __html: contentHtml }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>
      <p className="text-xs text-muted">
        In the print dialog, select &quot;Save as PDF&quot; to download.
      </p>
    </div>
  );
}
