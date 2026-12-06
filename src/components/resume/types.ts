// ── Shared TypeScript types for Resume Builder ──

export type ResumeProfile = {
  // Personal
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portfolio: string;
  location: string;

  // Education
  degree: string;
  branch: string;
  university: string;
  cgpa: string;
  graduationYear: string;

  // Skills
  technicalSkills: string;   // comma-separated
  softSkills: string;

  // Projects (up to 5)
  projects: Project[];

  // Experience
  experience: Experience[];

  // Extras
  certifications: string;
  achievements: string;
  languages: string;

  // Target
  targetRole: string;
  jobDescription: string;
};

export type Project = {
  id: string;
  title: string;
  description: string;
  techStack: string;
  link: string;
};

export type Experience = {
  id: string;
  company: string;
  role: string;
  duration: string;
  description: string;
};

export type GeneratedResume = {
  summary: string;
  skills: string[];
  projects: Project[];
  experience: Experience[];
  certifications: string[];
  achievements: string[];
  recommendedSkillsToLearn: string[];
};

export type ResumeVersion = {
  id: string;
  name: string;
  createdAt: string;
  profile: ResumeProfile;
  generated: GeneratedResume | null;
  templateId: TemplateId;
  atsScore: ATSScore | null;
};

export type ATSScore = {
  total: number;
  keyword: number;
  skills: number;
  relevance: number;
  formatting: number;
  readability: number;
  missingKeywords: string[];
  matchedKeywords: string[];
};

export type TemplateId =
  | "ats"
  | "modern"
  | "minimal"
  | "professional"
  | "technical"
  | "creative"
  | "fresher"
  | "experienced"
  | "aiml"
  | "software"
  | "datascience"
  | "design";

export type TemplateConfig = {
  id: TemplateId;
  name: string;
  description: string;
  bestFor: string[];
  accentColor: string;
  accentColorHex: string;
  headerStyle: "centered" | "left" | "split";
  sectionStyle: "underline" | "box" | "sidebar" | "none";
  bulletStyle: "dash" | "dot" | "arrow" | "square";
  fontScale: "sm" | "base" | "lg";
  showDividers: boolean;
  compactMode: boolean;
  icon: string;
};

export const FORM_STEPS = [
  { id: 1, label: "Personal Info", icon: "👤" },
  { id: 2, label: "Education", icon: "🎓" },
  { id: 3, label: "Skills", icon: "⚡" },
  { id: 4, label: "Projects", icon: "🚀" },
  { id: 5, label: "Experience", icon: "💼" },
  { id: 6, label: "Extras", icon: "🏆" },
  { id: 7, label: "Target Role", icon: "🎯" },
] as const;

export const DEFAULT_PROFILE: ResumeProfile = {
  name: "",
  email: "",
  phone: "",
  linkedin: "",
  github: "",
  portfolio: "",
  location: "",
  degree: "B.E.",
  branch: "Computer Science Engineering",
  university: "Sathyabama Institute of Science and Technology",
  cgpa: "",
  graduationYear: "2025",
  technicalSkills: "",
  softSkills: "",
  projects: [],
  experience: [],
  certifications: "",
  achievements: "",
  languages: "English",
  targetRole: "",
  jobDescription: "",
};
