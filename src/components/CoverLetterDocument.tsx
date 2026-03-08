"use client";

import { CoverLetterData } from "@/lib/types";
import { ResumeTheme, getSeparatorChar } from "@/lib/themes";

interface CoverLetterDocumentProps {
  data: CoverLetterData;
  theme: ResumeTheme;
}

export function CoverLetterDocument({ data, theme }: CoverLetterDocumentProps) {
  const sep = getSeparatorChar(theme.layout.contactSeparator);
  const isCenter = theme.layout.headerAlignment === "center";

  const contactItems = [
    data.senderContact.location,
    data.senderContact.email,
    data.senderContact.phone,
  ].filter(Boolean);

  return (
    <div
      style={{
        fontFamily: theme.fonts.body,
        color: theme.colors.text,
        lineHeight: 1.6,
        fontSize: "11pt",
      }}
    >
      {/* Header - matches resume header style */}
      <header
        style={{
          textAlign: isCenter ? "center" : "left",
          paddingBottom: "10pt",
          marginBottom: "20pt",
          borderBottom: `2px solid ${theme.colors.primary}`,
        }}
      >
        <h1
          style={{
            fontFamily: theme.fonts.heading,
            fontSize: "26pt",
            fontWeight: 700,
            color: theme.colors.primary,
            letterSpacing: "1.5px",
            margin: 0,
            lineHeight: 1.1,
          }}
        >
          {data.senderName}
        </h1>
        <div
          style={{
            display: "flex",
            justifyContent: isCenter ? "center" : "flex-start",
            flexWrap: "wrap",
            gap: sep ? "0" : "14pt",
            marginTop: "8pt",
            fontSize: "9.5pt",
            color: theme.colors.subtext,
            alignItems: "center",
          }}
        >
          {contactItems.map((item, i) => (
            <span
              key={i}
              style={{
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              {i > 0 && sep && (
                <span
                  style={{
                    margin: "0 8pt",
                    color: theme.colors.accent,
                    fontSize: "8pt",
                  }}
                >
                  {sep}
                </span>
              )}
              <span>{item}</span>
            </span>
          ))}
        </div>
      </header>

      {/* Date */}
      <p style={{ fontSize: "10.5pt", margin: "0 0 18pt 0", color: theme.colors.subtext }}>
        {data.date}
      </p>

      {/* Recipient */}
      <div style={{ fontSize: "10.5pt", lineHeight: 1.5, marginBottom: "18pt" }}>
        <p style={{ margin: 0, fontWeight: 600 }}>{data.recipientName}</p>
        {data.recipientTitle && <p style={{ margin: 0 }}>{data.recipientTitle}</p>}
        <p style={{ margin: 0 }}>{data.companyName}</p>
        {data.companyAddress && <p style={{ margin: 0 }}>{data.companyAddress}</p>}
      </div>

      {/* Body */}
      <div>
        <p
          style={{
            fontWeight: 600,
            marginBottom: "12pt",
            fontSize: "11pt",
          }}
        >
          {data.greeting}
        </p>

        {data.paragraphs.map((para, i) => (
          <p
            key={i}
            style={{
              marginBottom: "12pt",
              fontSize: "11pt",
              lineHeight: 1.65,
              textAlign: "justify",
            }}
          >
            {para}
          </p>
        ))}

        <p
          style={{
            marginTop: "24pt",
            marginBottom: "4pt",
            fontSize: "11pt",
          }}
        >
          {data.closing}
        </p>

        <p
          style={{
            fontFamily: theme.fonts.heading,
            fontSize: "14pt",
            color: theme.colors.primary,
            fontWeight: 700,
            marginTop: "8pt",
          }}
        >
          {data.signature}
        </p>
      </div>
    </div>
  );
}
