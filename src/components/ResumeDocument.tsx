"use client";

import { ResumeData } from "@/lib/types";
import {
  ResumeTheme,
  getSeparatorChar,
  getSectionTitleStyles,
  getPageAccentStyles,
} from "@/lib/themes";

interface ResumeDocumentProps {
  data: ResumeData;
  theme: ResumeTheme;
}

function ContactIcon({ type, color }: { type: string; color: string }) {
  const size = 13;
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    style: { display: "inline-block", verticalAlign: "middle", flexShrink: 0 },
  };

  switch (type) {
    case "email":
      return (
        <svg {...props}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <polyline points="22,4 12,13 2,4" />
        </svg>
      );
    case "phone":
      return (
        <svg {...props}>
          <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
        </svg>
      );
    case "location":
      return (
        <svg {...props}>
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case "link":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
        </svg>
      );
    default:
      return null;
  }
}

export function ResumeDocument({ data, theme }: ResumeDocumentProps) {
  const sep = getSeparatorChar(theme.layout.contactSeparator);
  const isCenter = theme.layout.headerAlignment === "center";

  const contactItems: { icon: string; text: string }[] = [];
  if (data.contact.location)
    contactItems.push({ icon: "location", text: data.contact.location });
  if (data.contact.email)
    contactItems.push({ icon: "email", text: data.contact.email });
  if (data.contact.phone)
    contactItems.push({ icon: "phone", text: data.contact.phone });
  if (data.contact.linkedin)
    contactItems.push({ icon: "link", text: data.contact.linkedin });
  if (data.contact.website)
    contactItems.push({ icon: "link", text: data.contact.website });

  const sectionTitleStyle = getSectionTitleStyles(
    theme.layout.sectionStyle,
    theme
  );

  return (
    <div
      style={{
        fontFamily: theme.fonts.body,
        color: theme.colors.text,
        lineHeight: 1.4,
        fontSize: "10pt",
      }}
    >
      {/* Header */}
      <header
        style={{
          textAlign: isCenter ? "center" : "left",
          paddingBottom: "10pt",
          marginBottom: "4pt",
          borderBottom: `2px solid ${theme.colors.primary}`,
        }}
      >
        <h1
          style={{
            fontFamily: theme.fonts.heading,
            fontSize: "28pt",
            fontWeight: 700,
            color: theme.colors.primary,
            letterSpacing: "1.5px",
            margin: 0,
            lineHeight: 1.1,
          }}
        >
          {data.name}
        </h1>
        {data.designation && (
          <p
            style={{
              fontFamily: theme.fonts.body,
              fontSize: "11.5pt",
              color: theme.colors.subtext,
              letterSpacing: "0.5px",
              margin: "4pt 0 0 0",
              fontWeight: 500,
            }}
          >
            {data.designation}
          </p>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: isCenter ? "center" : "flex-start",
            flexWrap: "wrap",
            gap: sep ? "0" : "14pt",
            marginTop: "8pt",
            fontSize: "9pt",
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
                gap: "4pt",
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
              <ContactIcon type={item.icon} color={theme.colors.primary} />
              <span>{item.text}</span>
            </span>
          ))}
        </div>
      </header>

      {/* Professional Summary */}
      {data.summary && (
        <section className="resume-section">
          <h2 style={sectionTitleStyle}>Professional Summary</h2>
          <p
            style={{
              fontSize: "10pt",
              lineHeight: 1.55,
              color: theme.colors.text,
              margin: 0,
            }}
          >
            {data.summary}
          </p>
        </section>
      )}

      {/* Work Experience */}
      {data.experience?.length > 0 && (
        <section className="resume-section">
          <h2 style={sectionTitleStyle}>Work Experience</h2>
          {data.experience.map((exp, i) => (
            <div key={i} className="resume-entry" style={{ marginBottom: "10pt" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  flexWrap: "wrap",
                  gap: "4pt",
                }}
              >
                <div>
                  <span
                    style={{
                      fontWeight: 700,
                      fontSize: "10.5pt",
                      color: theme.colors.text,
                    }}
                  >
                    {exp.title}
                  </span>
                  {exp.company && (
                    <span
                      style={{
                        color: theme.colors.primary,
                        marginLeft: "6pt",
                        fontWeight: 600,
                      }}
                    >
                      | {exp.company}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: "9pt",
                    color: theme.colors.subtext,
                    whiteSpace: "nowrap",
                  }}
                >
                  {exp.location && <span>{exp.location}</span>}
                  {exp.location && exp.dates && <span> | </span>}
                  {exp.dates && <span>{exp.dates}</span>}
                </div>
              </div>
              {exp.bullets?.length > 0 && (
                <ul
                  style={{
                    margin: "4pt 0 0 0",
                    paddingLeft: "16pt",
                    listStyleType: "disc",
                  }}
                >
                  {exp.bullets.map((bullet, j) => (
                    <li
                      key={j}
                      style={{
                        marginBottom: "2pt",
                        fontSize: "10pt",
                        lineHeight: 1.45,
                      }}
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {data.education?.length > 0 && (
        <section className="resume-section">
          <h2 style={sectionTitleStyle}>Education</h2>
          {data.education.map((edu, i) => (
            <div key={i} className="resume-entry" style={{ marginBottom: "6pt" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  flexWrap: "wrap",
                  gap: "4pt",
                }}
              >
                <div>
                  <span
                    style={{
                      fontWeight: 700,
                      fontSize: "10.5pt",
                    }}
                  >
                    {edu.degree}
                  </span>
                  {edu.institution && (
                    <span
                      style={{
                        color: theme.colors.primary,
                        marginLeft: "6pt",
                        fontWeight: 600,
                      }}
                    >
                      | {edu.institution}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: "9pt",
                    color: theme.colors.subtext,
                    whiteSpace: "nowrap",
                  }}
                >
                  {edu.location && <span>{edu.location}</span>}
                  {edu.location && edu.date && <span> | </span>}
                  {edu.date && <span>{edu.date}</span>}
                </div>
              </div>
              {edu.details && (
                <p
                  style={{
                    fontSize: "9.5pt",
                    color: theme.colors.subtext,
                    margin: "2pt 0 0 0",
                    fontStyle: "italic",
                  }}
                >
                  {edu.details}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {data.skills?.length > 0 && (
        <section className="resume-section">
          <h2 style={sectionTitleStyle}>Skills</h2>
          <div style={{ fontSize: "10pt" }}>
            {data.skills.map((cat, i) => (
              <div key={i} className="resume-entry" style={{ marginBottom: "4pt", lineHeight: 1.5 }}>
                <strong style={{ color: theme.colors.primary }}>{cat.category}:</strong>{" "}
                <span>{cat.items}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {data.certifications?.length > 0 && (
        <section className="resume-section">
          <h2 style={sectionTitleStyle}>Certifications</h2>
          {data.certifications.map((cert, i) => (
            <div
              key={i}
              className="resume-entry"
              style={{
                marginBottom: "4pt",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                flexWrap: "wrap",
              }}
            >
              <div>
                <span style={{ fontWeight: 700, fontSize: "10pt" }}>
                  {cert.name}
                </span>
                {cert.issuer && (
                  <span
                    style={{
                      color: theme.colors.subtext,
                      marginLeft: "6pt",
                      fontSize: "9.5pt",
                    }}
                  >
                    — {cert.issuer}
                  </span>
                )}
              </div>
              {cert.date && (
                <span
                  style={{
                    fontSize: "9pt",
                    color: theme.colors.subtext,
                  }}
                >
                  {cert.date}
                </span>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
