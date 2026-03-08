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

export function LetterPreview({ children, theme, label }: LetterPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [contentHtml, setContentHtml] = useState("");

  const updateScale = useCallback(() => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.clientWidth;
      const newScale = Math.min((containerWidth - 32) / PAGE_WIDTH_PX, 1);
      setScale(newScale);
    }
  }, []);

  const updateMeasurement = useCallback(() => {
    if (!measureRef.current) return;
    const height = measureRef.current.scrollHeight;
    const count = Math.max(1, Math.ceil(height / CONTENT_HEIGHT_PX));
    setPageCount(count);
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
    if (!contentHtml) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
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
      min-height: 11in;
      padding: 0.6in 0.7in;
      ${accentCSS}
    }
  </style>
</head>
<body>
  <div class="page">${contentHtml}</div>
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
            Array.from({ length: pageCount }).map((_, pageIdx) => (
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
                {/* Inner clip div - clips to the content area, not the padding box */}
                <div
                  style={{
                    height: `${CONTENT_HEIGHT_PX}px`,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      transform: `translateY(-${pageIdx * CONTENT_HEIGHT_PX}px)`,
                    }}
                    dangerouslySetInnerHTML={{ __html: contentHtml }}
                  />
                </div>
              </div>
            ))}
        </div>
      </div>
      <p className="text-xs text-muted">
        In the print dialog, select &quot;Save as PDF&quot; to download.
      </p>
    </div>
  );
}
