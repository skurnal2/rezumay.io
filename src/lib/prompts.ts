import { UserProfile } from "./types";

const RESUME_JSON_SCHEMA = `
{
  "resume": {
    "name": "Full Name",
    "designation": "Professional Title (e.g., Senior Software Engineer, Project Manager, Data Analyst)",
    "contact": {
      "email": "email@example.com",
      "phone": "(555) 123-4567",
      "location": "City, ST",
      "linkedin": "linkedin.com/in/handle (optional, omit key if empty)",
      "website": "website.com (optional, omit key if empty)"
    },
    "summary": "2-3 sentence professional summary. Compelling, achievement-focused, targeting the candidate's strongest value proposition.",
    "experience": [
      {
        "title": "Job Title",
        "company": "Company Name",
        "location": "City, ST",
        "dates": "Mon YYYY – Mon YYYY (or 'Present')",
        "bullets": [
          "Start each bullet with a STRONG action verb. Include quantifiable results (numbers, %, $). Focus on IMPACT not duties.",
          "Second bullet..."
        ]
      }
    ],
    "education": [
      {
        "degree": "B.S. Computer Science",
        "institution": "University Name",
        "location": "City, ST (optional)",
        "date": "YYYY",
        "details": "GPA, honors, relevant coursework (optional)"
      }
    ],
    "skills": [
      {
        "category": "Category Name (e.g., Technical Skills, Languages, Tools)",
        "items": "Skill1, Skill2, Skill3 (comma-separated)"
      }
    ],
    "certifications": [
      {
        "name": "Certification Name",
        "issuer": "Issuing Organization",
        "date": "YYYY"
      }
    ]
  },
  "coverLetter": {
    "senderName": "Full Name",
    "senderContact": {
      "email": "email@example.com",
      "phone": "(555) 123-4567",
      "location": "City, ST"
    },
    "date": "Month Day, Year",
    "recipientName": "Hiring Manager",
    "companyName": "[Company Name]",
    "greeting": "Dear Hiring Manager,",
    "paragraphs": [
      "Opening paragraph: Express interest and mention the role. Hook the reader.",
      "Body paragraph 1: Highlight 2-3 key qualifications with specific examples.",
      "Body paragraph 2: Show cultural fit and enthusiasm for the company.",
      "Closing paragraph: Call to action, express eagerness for interview."
    ],
    "closing": "Sincerely,",
    "signature": "Full Name"
  }
}`.trim();

const ATS_RULES = `
ATS OPTIMIZATION RULES (CRITICAL - you MUST follow these):
- Use standard section names: "Professional Summary", "Work Experience", "Education", "Skills", "Certifications"
- Every bullet MUST start with a strong action verb (Led, Developed, Managed, Implemented, Designed, Optimized, Delivered, Spearheaded, Architected, Streamlined, etc.)
- Include quantifiable achievements: numbers, percentages, dollar amounts, team sizes, timelines
- Use standard industry terminology - avoid creative/unusual phrasing
- Organize skills into logical categories (Technical Skills, Tools & Platforms, Soft Skills, etc.)
- Include both full phrases AND acronym variants for key certifications/methodologies
- Keep professional summary to 2-3 impactful sentences
- List experience in reverse chronological order
- Each position should have 3-5 strong bullets
`.trim();

export function buildTemplatePrompt(profile: UserProfile, pageCount: number = 1): string {
  const pageInstruction = pageCount === 1
    ? "The resume should fit on ONE page. Be concise, prioritize the most relevant and impactful content, use 3-4 bullets per role."
    : `The resume should fill ${pageCount} pages worth of content. Include detailed experience with 4-6 bullets per role, comprehensive skills, and thorough descriptions.`;

  return `You are an expert resume writer who creates compelling, ATS-optimized resumes and cover letters.

${ATS_RULES}

PAGE LENGTH: ${pageInstruction}

Using the following personal information, create a polished professional resume and a cover letter template.

For the cover letter template, use placeholder text like "[Company Name]" and "[Position Title]" where job-specific info would go, since this is a general template.

PERSONAL INFORMATION:
${JSON.stringify(profile, null, 2)}

Output ONLY valid JSON matching this exact structure (no explanation, no markdown fences, just raw JSON):
${RESUME_JSON_SCHEMA}

Make the content compelling and achievement-focused. Transform basic job descriptions into impactful, results-driven statements. If the user provided bullet points, enhance them significantly. If they provided a summary, rewrite it to be more powerful.

IMPORTANT: Output raw JSON only. No \`\`\`json fences. No explanatory text.`;
}

export function buildJobTailoredPrompt(
  resumeJson: string,
  coverLetterJson: string,
  jobDescription: string,
  pageCount: number
): string {
  return `You are an expert resume writer specializing in ATS optimization and job targeting.

${ATS_RULES}

KEYWORD OPTIMIZATION:
- Extract key skills, tools, certifications, and terminology from the job description
- Naturally weave those keywords into the summary, experience bullets, and skills
- Include both exact-match keywords AND acronym/full-name variants (e.g., "PMP" AND "Project Management Professional")
- Prioritize keywords that appear multiple times in the job description

PAGE LENGTH: This resume must fill ${pageCount} page${pageCount > 1 ? "s" : ""}. ${
    pageCount === 1
      ? "Be concise, prioritize most relevant experience, 3-4 bullets per role."
      : `Include detailed experience with 4-6 bullets per role, comprehensive skills section, and thorough descriptions to fill ${pageCount} pages.`
  }

CURRENT RESUME DATA:
${resumeJson}

CURRENT COVER LETTER DATA:
${coverLetterJson}

JOB DESCRIPTION:
${jobDescription}

INSTRUCTIONS:
1. Rewrite the professional summary to directly target this specific role
2. Reorder and rewrite experience bullets to emphasize relevant accomplishments
3. Add job-specific keywords naturally throughout
4. Update skills to prioritize those mentioned in the job description
5. For the cover letter: replace all placeholders, address the specific role/company, highlight 2-3 directly relevant qualifications
6. Extract the company name and job title from the job description for the cover letter

Output ONLY valid JSON with this structure:
{
  "resume": { ... same structure as input ... },
  "coverLetter": { ... same structure as input ... }
}

IMPORTANT: Output raw JSON only. No \`\`\`json fences. No explanatory text.`;
}

export function buildChatRefinementPrompt(
  resumeJson: string,
  coverLetterJson: string,
  instruction: string,
  target: "resume" | "cover-letter" | "both"
): string {
  const docs =
    target === "resume"
      ? `CURRENT RESUME DATA:\n${resumeJson}`
      : target === "cover-letter"
      ? `CURRENT COVER LETTER DATA:\n${coverLetterJson}`
      : `CURRENT RESUME DATA:\n${resumeJson}\n\nCURRENT COVER LETTER DATA:\n${coverLetterJson}`;

  const outputInstructions =
    target === "resume"
      ? 'Output ONLY the modified resume JSON object (just the resume object, not wrapped). Same structure as input.'
      : target === "cover-letter"
      ? 'Output ONLY the modified cover letter JSON object (just the coverLetter object, not wrapped). Same structure as input.'
      : 'Output ONLY valid JSON: { "resume": { ... }, "coverLetter": { ... } }';

  return `You are an expert resume and cover letter editor. You make PRECISE, TARGETED modifications.

${target !== "cover-letter" ? ATS_RULES : ""}

CRITICAL PRESERVATION RULES (YOU MUST FOLLOW THESE):
1. You MUST return the COMPLETE document with ALL sections intact: name, designation, contact, summary, ALL experience entries, ALL education entries, ALL skills categories, and ALL certifications.
2. NEVER remove, omit, or drop any sections, job entries, education entries, skills, or certifications unless the user EXPLICITLY says "remove" or "delete" that specific item.
3. If the user says "don't emphasize", "less emphasis", or "de-emphasize" something, reduce its prominence (e.g., fewer bullets, shorter descriptions, move it lower in the list) but KEEP IT PRESENT in the output.
4. Everything not specifically mentioned by the user MUST remain EXACTLY as-is — same text, same structure, same content, same number of entries.
5. Only modify the specific aspects the user's instruction directly addresses. Leave everything else untouched.
6. The output JSON must have the same keys and array lengths as the input, except where the user's change specifically requires adding or removing items.

${docs}

USER REQUEST: ${instruction}

Apply ONLY the user's requested changes. Do NOT make any other modifications. Maintain ATS optimization and professional quality.
${outputInstructions}

IMPORTANT: Output raw JSON only. No \`\`\`json fences. No explanatory text. Double-check that ALL sections and entries from the input are present in your output.`;
}

export function buildAtsChecklistPrompt(resumeJson: string, jobDescription: string): string {
  return `Analyze this resume data against the job description for ATS compatibility.

RESUME DATA:
${resumeJson}

JOB DESCRIPTION:
${jobDescription}

Respond in this exact JSON format:
{
  "score": <number 0-100>,
  "keywordsFound": [<list of job description keywords found in resume>],
  "keywordsMissing": [<list of important job description keywords NOT in resume>],
  "headingsOk": <boolean - true if standard section headings are used>,
  "actionVerbs": <boolean - true if bullets start with action verbs>,
  "quantifiedAchievements": <number - count of bullets with numbers/metrics>,
  "suggestions": [<list of 2-3 specific improvement suggestions>]
}

Output ONLY valid JSON. No explanations. No markdown fences.`;
}
