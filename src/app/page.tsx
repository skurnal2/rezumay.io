"use client";

import { useEffect, useState, useCallback } from "react";
import {
  UserProfile,
  Education,
  WorkExperience,
  Certification,
  emptyProfile,
} from "@/lib/types";

function genId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>(emptyProfile);
  const [skillsText, setSkillsText] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        setProfile(data);
        setSkillsText((data.skills || []).join(", "));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    setStatus(null);
    const profileToSave = {
      ...profile,
      skills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileToSave),
      });
      setProfile(profileToSave);
      setStatus("Profile saved successfully!");
    } catch {
      setStatus("Failed to save profile.");
    }
    setSaving(false);
  }, [profile, skillsText]);

  const updatePersonal = (field: string, value: string) => {
    setProfile((p) => ({
      ...p,
      personalInfo: { ...p.personalInfo, [field]: value },
    }));
  };

  const addEducation = () => {
    setProfile((p) => ({
      ...p,
      education: [
        ...p.education,
        { id: genId(), degree: "", institution: "", location: "", graduationDate: "", gpa: "", highlights: "" },
      ],
    }));
  };

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setProfile((p) => ({
      ...p,
      education: p.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const removeEducation = (id: string) => {
    setProfile((p) => ({ ...p, education: p.education.filter((e) => e.id !== id) }));
  };

  const addWork = () => {
    setProfile((p) => ({
      ...p,
      workExperience: [
        ...p.workExperience,
        { id: genId(), title: "", company: "", location: "", startDate: "", endDate: "", current: false, bullets: [""] },
      ],
    }));
  };

  const updateWork = (id: string, field: keyof WorkExperience, value: unknown) => {
    setProfile((p) => ({
      ...p,
      workExperience: p.workExperience.map((w) =>
        w.id === id ? { ...w, [field]: value } : w
      ),
    }));
  };

  const removeWork = (id: string) => {
    setProfile((p) => ({
      ...p,
      workExperience: p.workExperience.filter((w) => w.id !== id),
    }));
  };

  const addCert = () => {
    setProfile((p) => ({
      ...p,
      certifications: [
        ...p.certifications,
        { id: genId(), name: "", issuer: "", date: "", expirationDate: "" },
      ],
    }));
  };

  const updateCert = (id: string, field: keyof Certification, value: string) => {
    setProfile((p) => ({
      ...p,
      certifications: p.certifications.map((c) =>
        c.id === id ? { ...c, [field]: value } : c
      ),
    }));
  };

  const removeCert = (id: string) => {
    setProfile((p) => ({
      ...p,
      certifications: p.certifications.filter((c) => c.id !== id),
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted">Loading profile...</p>
      </div>
    );
  }

  const inputClass = "mt-1 w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary";
  const fieldInputClass = "px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your Profile</h1>
        <button
          onClick={save}
          disabled={saving}
          className="px-5 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-hover disabled:opacity-50 transition-colors"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>
      {status && (
        <p className={`text-sm ${status.includes("success") ? "text-success" : "text-danger"}`}>
          {status}
        </p>
      )}

      {/* Personal Info */}
      <section className="bg-card rounded-xl border border-border p-6 space-y-4">
        <h2 className="text-lg font-semibold">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              ["name", "Full Name"],
              ["designation", "Designation / Job Title"],
              ["email", "Email"],
              ["phone", "Phone"],
              ["location", "Location"],
              ["linkedin", "LinkedIn URL"],
              ["website", "Website / Portfolio"],
            ] as const
          ).map(([field, label]) => (
            <label key={field} className="block">
              <span className="text-sm font-medium text-muted">{label}</span>
              <input
                type="text"
                value={profile.personalInfo[field]}
                onChange={(e) => updatePersonal(field, e.target.value)}
                className={inputClass}
              />
            </label>
          ))}
        </div>
      </section>

      {/* Summary */}
      <section className="bg-card rounded-xl border border-border p-6 space-y-4">
        <h2 className="text-lg font-semibold">Professional Summary</h2>
        <textarea
          rows={4}
          value={profile.summary}
          onChange={(e) => setProfile((p) => ({ ...p, summary: e.target.value }))}
          className={`w-full ${inputClass} resize-y`}
        />
      </section>

      {/* Work Experience */}
      <section className="bg-card rounded-xl border border-border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Work Experience</h2>
          <button onClick={addWork} className="text-sm text-primary font-medium hover:underline">
            + Add Position
          </button>
        </div>
        {profile.workExperience.map((work) => (
          <div key={work.id} className="border border-border rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
                <div>
                  <span className="text-xs text-muted">Job Title</span>
                  <input value={work.title} onChange={(e) => updateWork(work.id, "title", e.target.value)} className={fieldInputClass + " w-full"} />
                </div>
                <div>
                  <span className="text-xs text-muted">Company</span>
                  <input value={work.company} onChange={(e) => updateWork(work.id, "company", e.target.value)} className={fieldInputClass + " w-full"} />
                </div>
                <div>
                  <span className="text-xs text-muted">Location</span>
                  <input value={work.location} onChange={(e) => updateWork(work.id, "location", e.target.value)} className={fieldInputClass + " w-full"} />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <span className="text-xs text-muted">Start Date</span>
                    <input value={work.startDate} onChange={(e) => updateWork(work.id, "startDate", e.target.value)} className={fieldInputClass + " w-full"} />
                  </div>
                  <div className="flex-1">
                    <span className="text-xs text-muted">End Date</span>
                    <input value={work.endDate} disabled={work.current} onChange={(e) => updateWork(work.id, "endDate", e.target.value)} className={fieldInputClass + " w-full disabled:opacity-50"} />
                  </div>
                </div>
              </div>
              <button onClick={() => removeWork(work.id)} className="ml-3 text-danger hover:underline text-sm">Remove</button>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={work.current} onChange={(e) => updateWork(work.id, "current", e.target.checked)} />
              Currently working here
            </label>
            <div className="space-y-2">
              <span className="text-sm font-medium text-muted">Accomplishments / Responsibilities</span>
              {work.bullets.map((bullet, bi) => (
                <div key={bi} className="flex gap-2">
                  <input
                    value={bullet}
                    onChange={(e) => {
                      const newBullets = [...work.bullets];
                      newBullets[bi] = e.target.value;
                      updateWork(work.id, "bullets", newBullets);
                    }}
                    className={`flex-1 ${fieldInputClass}`}
                  />
                  <button
                    onClick={() => {
                      const newBullets = work.bullets.filter((_, i) => i !== bi);
                      updateWork(work.id, "bullets", newBullets.length ? newBullets : [""]);
                    }}
                    className="text-danger text-sm px-2"
                  >
                    x
                  </button>
                </div>
              ))}
              <button
                onClick={() => updateWork(work.id, "bullets", [...work.bullets, ""])}
                className="text-sm text-primary hover:underline"
              >
                + Add bullet
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Education */}
      <section className="bg-card rounded-xl border border-border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Education</h2>
          <button onClick={addEducation} className="text-sm text-primary font-medium hover:underline">
            + Add Education
          </button>
        </div>
        {profile.education.map((edu) => (
          <div key={edu.id} className="border border-border rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
                <div><span className="text-xs text-muted">Degree</span><input value={edu.degree} onChange={(e) => updateEducation(edu.id, "degree", e.target.value)} className={fieldInputClass + " w-full"} /></div>
                <div><span className="text-xs text-muted">Institution</span><input value={edu.institution} onChange={(e) => updateEducation(edu.id, "institution", e.target.value)} className={fieldInputClass + " w-full"} /></div>
                <div><span className="text-xs text-muted">Location</span><input value={edu.location} onChange={(e) => updateEducation(edu.id, "location", e.target.value)} className={fieldInputClass + " w-full"} /></div>
                <div><span className="text-xs text-muted">Graduation Date</span><input value={edu.graduationDate} onChange={(e) => updateEducation(edu.id, "graduationDate", e.target.value)} className={fieldInputClass + " w-full"} /></div>
                <div><span className="text-xs text-muted">GPA</span><input value={edu.gpa} onChange={(e) => updateEducation(edu.id, "gpa", e.target.value)} className={fieldInputClass + " w-full"} /></div>
              </div>
              <button onClick={() => removeEducation(edu.id)} className="ml-3 text-danger hover:underline text-sm">Remove</button>
            </div>
            <div>
              <span className="text-xs text-muted">Highlights</span>
              <textarea value={edu.highlights} onChange={(e) => updateEducation(edu.id, "highlights", e.target.value)} rows={2} className={`w-full ${fieldInputClass} resize-y`} />
            </div>
          </div>
        ))}
      </section>

      {/* Certifications */}
      <section className="bg-card rounded-xl border border-border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Certifications</h2>
          <button onClick={addCert} className="text-sm text-primary font-medium hover:underline">
            + Add Certification
          </button>
        </div>
        {profile.certifications.map((cert) => (
          <div key={cert.id} className="border border-border rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
                <div><span className="text-xs text-muted">Certification Name</span><input value={cert.name} onChange={(e) => updateCert(cert.id, "name", e.target.value)} className={fieldInputClass + " w-full"} /></div>
                <div><span className="text-xs text-muted">Issuing Organization</span><input value={cert.issuer} onChange={(e) => updateCert(cert.id, "issuer", e.target.value)} className={fieldInputClass + " w-full"} /></div>
                <div><span className="text-xs text-muted">Date Obtained</span><input value={cert.date} onChange={(e) => updateCert(cert.id, "date", e.target.value)} className={fieldInputClass + " w-full"} /></div>
                <div><span className="text-xs text-muted">Expiration Date</span><input value={cert.expirationDate} onChange={(e) => updateCert(cert.id, "expirationDate", e.target.value)} className={fieldInputClass + " w-full"} /></div>
              </div>
              <button onClick={() => removeCert(cert.id)} className="ml-3 text-danger hover:underline text-sm">Remove</button>
            </div>
          </div>
        ))}
      </section>

      {/* Skills */}
      <section className="bg-card rounded-xl border border-border p-6 space-y-4">
        <h2 className="text-lg font-semibold">Skills</h2>
        <p className="text-sm text-muted">Comma-separated list</p>
        <textarea
          rows={3}
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          className={`w-full ${inputClass} resize-y`}
        />
      </section>

      <div className="flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="px-6 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary-hover disabled:opacity-50 transition-colors"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </div>
  );
}
