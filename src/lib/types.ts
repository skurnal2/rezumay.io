// ---- Profile Form Types (user input) ----

export interface PersonalInfo {
  name: string;
  designation: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  graduationDate: string;
  gpa: string;
  highlights: string;
}

export interface WorkExperience {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  expirationDate: string;
}

export interface UserProfile {
  personalInfo: PersonalInfo;
  education: Education[];
  workExperience: WorkExperience[];
  certifications: Certification[];
  skills: string[];
  summary: string;
}

export const emptyProfile: UserProfile = {
  personalInfo: {
    name: "",
    designation: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    website: "",
  },
  education: [],
  workExperience: [],
  certifications: [],
  skills: [],
  summary: "",
};

// ---- Generated Resume/Cover Letter Types (Claude output) ----

export interface ResumeContact {
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  website?: string;
}

export interface ResumeExperience {
  title: string;
  company: string;
  location: string;
  dates: string;
  bullets: string[];
}

export interface ResumeEducation {
  degree: string;
  institution: string;
  location?: string;
  date: string;
  details?: string;
}

export interface ResumeSkillCategory {
  category: string;
  items: string;
}

export interface ResumeCertification {
  name: string;
  issuer: string;
  date: string;
}

export interface ResumeData {
  name: string;
  designation?: string;
  contact: ResumeContact;
  summary: string;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  skills: ResumeSkillCategory[];
  certifications: ResumeCertification[];
}

export interface CoverLetterData {
  senderName: string;
  senderContact: {
    email: string;
    phone: string;
    location: string;
  };
  date: string;
  recipientName: string;
  recipientTitle?: string;
  companyName: string;
  companyAddress?: string;
  greeting: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export interface TemplateStore {
  id: string;
  name: string;
  themeId: string;
  resume: ResumeData;
  coverLetter: CoverLetterData;
  createdAt: string;
}

export interface TemplateListItem {
  id: string;
  name: string;
  themeId: string;
  createdAt: string;
}

export interface JobApplication {
  slug: string;
  jobTitle: string;
  company: string;
  themeId: string;
  createdAt: string;
}
