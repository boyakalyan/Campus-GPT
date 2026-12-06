import type { ATSScore, GeneratedResume, ResumeProfile } from "./types";

export function computeATSScore(
  profile: ResumeProfile,
  generated: GeneratedResume,
  jobAnalysis: { keywords: string[]; requiredSkills: string[] } | null
): ATSScore {
  const resumeText = buildResumeText(profile, generated).toLowerCase();
  const userSkills = profile.technicalSkills
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  // ── Keyword Match (0–30) ──────────────────────────────────────────
  const allKeywords = jobAnalysis?.keywords ?? [];
  let matchedKeywords: string[] = [];
  let missingKeywords: string[] = [];

  if (allKeywords.length > 0) {
    matchedKeywords = allKeywords.filter((kw) =>
      resumeText.includes(kw.toLowerCase())
    );
    missingKeywords = allKeywords.filter(
      (kw) => !resumeText.includes(kw.toLowerCase())
    );
    const keywordScore = Math.round((matchedKeywords.length / allKeywords.length) * 30);
    
    // ── Skills Match (0–25) ─────────────────────────────────────────
    const reqSkills = jobAnalysis?.requiredSkills ?? [];
    const matchedSkills = reqSkills.filter((s) =>
      userSkills.includes(s.toLowerCase())
    );
    const skillScore =
      reqSkills.length > 0
        ? Math.round((matchedSkills.length / reqSkills.length) * 25)
        : userSkills.length > 0 ? 20 : 10;

    // ── Role Relevance (0–20) ───────────────────────────────────────
    const roleWords = profile.targetRole.toLowerCase().split(/\s+/);
    const relevanceHits = roleWords.filter((w) => w.length > 3 && resumeText.includes(w));
    const relevanceScore = Math.min(20, relevanceHits.length * 5);

    // ── Formatting (0–15) ───────────────────────────────────────────
    let formattingScore = 0;
    if (profile.name) formattingScore += 3;
    if (profile.email) formattingScore += 2;
    if (profile.phone) formattingScore += 2;
    if (profile.degree || profile.university) formattingScore += 3;
    if (generated.skills.length > 0) formattingScore += 3;
    if (generated.summary) formattingScore += 2;

    // ── Readability (0–10) ──────────────────────────────────────────
    let readabilityScore = 0;
    const wordCount = resumeText.split(/\s+/).length;
    if (wordCount >= 200) readabilityScore += 4;
    else if (wordCount >= 100) readabilityScore += 2;
    if (generated.projects.length > 0) readabilityScore += 3;
    if (generated.summary && generated.summary.length > 80) readabilityScore += 3;

    const total = Math.min(
      100,
      keywordScore + skillScore + relevanceScore + formattingScore + readabilityScore
    );

    return {
      total,
      keyword: keywordScore,
      skills: skillScore,
      relevance: relevanceScore,
      formatting: formattingScore,
      readability: readabilityScore,
      matchedKeywords,
      missingKeywords: missingKeywords.slice(0, 10),
    };
  }

  // No JD provided — score based on completeness
  const completeness = computeCompleteness(profile, generated);
  return {
    total: completeness,
    keyword: 0,
    skills: userSkills.length > 3 ? 20 : Math.round(userSkills.length * 5),
    relevance: profile.targetRole ? 15 : 5,
    formatting: computeFormatting(profile, generated),
    readability: generated.summary ? 8 : 4,
    matchedKeywords: [],
    missingKeywords: [],
  };
}

function buildResumeText(profile: ResumeProfile, generated: GeneratedResume): string {
  return [
    profile.name,
    profile.targetRole,
    generated.summary,
    generated.skills.join(" "),
    ...generated.projects.map((p) => `${p.title} ${p.description} ${p.techStack}`),
    ...generated.experience.map((e) => `${e.role} ${e.company} ${e.description}`),
    profile.certifications,
    profile.achievements,
  ]
    .filter(Boolean)
    .join(" ");
}

function computeCompleteness(profile: ResumeProfile, generated: GeneratedResume): number {
  let score = 0;
  if (profile.name) score += 5;
  if (profile.email) score += 5;
  if (profile.phone) score += 5;
  if (profile.university) score += 10;
  if (profile.technicalSkills) score += 15;
  if (generated.summary) score += 15;
  if (generated.projects.length > 0) score += 15;
  if (generated.experience.length > 0) score += 10;
  if (profile.certifications) score += 10;
  if (profile.linkedin || profile.github) score += 5;
  if (profile.achievements) score += 5;
  return Math.min(95, score);
}

function computeFormatting(profile: ResumeProfile, generated: GeneratedResume): number {
  let score = 0;
  if (profile.name) score += 3;
  if (profile.email) score += 2;
  if (profile.phone) score += 2;
  if (profile.university) score += 3;
  if (generated.skills.length > 0) score += 3;
  if (generated.summary) score += 2;
  return Math.min(15, score);
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-yellow-600";
  return "text-red-500";
}

export function getScoreBg(score: number): string {
  if (score >= 80) return "bg-emerald-50 border-emerald-200";
  if (score >= 60) return "bg-yellow-50 border-yellow-200";
  return "bg-red-50 border-red-200";
}
