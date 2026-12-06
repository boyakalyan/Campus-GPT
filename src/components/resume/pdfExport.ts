import type { ResumeProfile, GeneratedResume } from "./types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const PAGE_W   = 210;          // A4 mm width
const PAGE_H   = 297;          // A4 mm height
const MARGIN_X = 18;           // left/right margin
const CONTENT_W = PAGE_W - MARGIN_X * 2;

type RGBTuple = [number, number, number];

const COLORS = {
  name:        [30, 30, 30]   as RGBTuple,
  accent:      [109, 40, 217] as RGBTuple,  // violet-700
  sectionTitle:[30, 30, 30]   as RGBTuple,
  body:        [55, 65, 81]   as RGBTuple,  // gray-700
  muted:       [107, 114, 128]as RGBTuple,  // gray-500
  rule:        [229, 231, 235]as RGBTuple,  // gray-200
  chip:        [237, 233, 254]as RGBTuple,  // violet-100 bg
  chipText:    [109, 40, 217] as RGBTuple,
};

// ─── Main export ──────────────────────────────────────────────────────────────

export async function generateResumePDF(
  profile: ResumeProfile,
  generated: GeneratedResume
): Promise<void> {
  // Dynamic import — keeps bundle lean and avoids SSR
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  let y = MARGIN_X; // current Y cursor

  // ── guard: ensure we don't overflow page ──────────────────────────────────
  const ensureSpace = (needed: number) => {
    if (y + needed > PAGE_H - 14) {
      doc.addPage();
      y = MARGIN_X;
    }
  };

  // ── horizontal rule ───────────────────────────────────────────────────────
  const rule = (thickness = 0.3) => {
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(thickness);
    doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);
    y += 3;
  };

  // ── section heading ───────────────────────────────────────────────────────
  const sectionHeading = (title: string) => {
    ensureSpace(10);
    y += 2;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.accent);
    doc.text(title.toUpperCase(), MARGIN_X, y);
    y += 1.5;
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.4);
    doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);
    y += 4;
    doc.setTextColor(...COLORS.body);
  };

  // ── wrapped text helper ───────────────────────────────────────────────────
  const wrappedText = (
    text: string,
    fontSize: number,
    style: "normal" | "bold" | "italic" = "normal",
    color: RGBTuple = COLORS.body,
    maxW = CONTENT_W
  ) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxW);
    const lineH = fontSize * 0.4;
    ensureSpace(lines.length * lineH + 2);
    doc.text(lines, MARGIN_X, y);
    y += lines.length * lineH + 1.5;
  };

  // ── bullet item ───────────────────────────────────────────────────────────
  const bullet = (text: string, indent = 3) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.body);
    const lines = doc.splitTextToSize(text, CONTENT_W - indent - 3);
    const lineH = 9 * 0.4;
    ensureSpace(lines.length * lineH + 1);
    doc.text("•", MARGIN_X + indent, y);
    doc.text(lines, MARGIN_X + indent + 3, y);
    y += lines.length * lineH + 1;
  };

  // ─────────────────────────────────────────────────────────────────────────
  // HEADER — Name
  // ─────────────────────────────────────────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...COLORS.name);
  doc.text(profile.name || "Resume", MARGIN_X, y);
  y += 8;

  // Target role subtitle
  if (profile.targetRole) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...COLORS.accent);
    doc.text(profile.targetRole, MARGIN_X, y);
    y += 6;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CONTACT LINE
  // ─────────────────────────────────────────────────────────────────────────
  const contactParts: string[] = [];
  if (profile.email)    contactParts.push(profile.email);
  if (profile.phone)    contactParts.push(profile.phone);
  if (profile.location) contactParts.push(profile.location);
  if (profile.linkedin) contactParts.push(profile.linkedin);
  if (profile.github)   contactParts.push(profile.github);
  if (profile.portfolio)contactParts.push(profile.portfolio);

  if (contactParts.length) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.muted);
    const contactLine = doc.splitTextToSize(contactParts.join("  |  "), CONTENT_W);
    doc.text(contactLine, MARGIN_X, y);
    y += contactLine.length * 3.5 + 1;
  }

  y += 1;
  rule(0.5);

  // ─────────────────────────────────────────────────────────────────────────
  // PROFESSIONAL SUMMARY
  // ─────────────────────────────────────────────────────────────────────────
  if (generated.summary) {
    sectionHeading("Professional Summary");
    wrappedText(generated.summary, 9.5);
    y += 1;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SKILLS
  // ─────────────────────────────────────────────────────────────────────────
  if (generated.skills && generated.skills.length > 0) {
    sectionHeading("Skills");
    // Render skills as inline comma-separated text (ATS-friendly)
    const skillsText = generated.skills.join("  •  ");
    wrappedText(skillsText, 9);
    y += 1;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // EDUCATION
  // ─────────────────────────────────────────────────────────────────────────
  if (profile.university || profile.degree) {
    sectionHeading("Education");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.sectionTitle);
    const degreeLabel = [profile.degree, profile.branch].filter(Boolean).join(" — ");
    doc.text(degreeLabel || "Degree", MARGIN_X, y);
    // Graduation year on the right
    if (profile.graduationYear) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...COLORS.muted);
      doc.text(profile.graduationYear, PAGE_W - MARGIN_X, y, { align: "right" });
    }
    y += 5;

    if (profile.university) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...COLORS.body);
      doc.text(profile.university, MARGIN_X, y);
      y += 4;
    }
    if (profile.cgpa) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...COLORS.muted);
      doc.text(`CGPA / Percentage: ${profile.cgpa}`, MARGIN_X, y);
      y += 4;
    }
    y += 1;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // EXPERIENCE / INTERNSHIPS
  // ─────────────────────────────────────────────────────────────────────────
  const experiences = generated.experience?.length ? generated.experience : profile.experience;
  if (experiences && experiences.length > 0) {
    sectionHeading("Experience / Internships");
    experiences.forEach(exp => {
      ensureSpace(14);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...COLORS.sectionTitle);
      doc.text(exp.role || "Role", MARGIN_X, y);
      if (exp.duration) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(...COLORS.muted);
        doc.text(exp.duration, PAGE_W - MARGIN_X, y, { align: "right" });
      }
      y += 4.5;

      if (exp.company) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9);
        doc.setTextColor(...COLORS.body);
        doc.text(exp.company, MARGIN_X, y);
        y += 4;
      }
      if (exp.description) {
        // Split description into lines per sentence / newline
        exp.description.split(/\n|(?<=\.)\s+/).filter(Boolean).forEach(line => {
          bullet(line.trim());
        });
      }
      y += 2;
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // PROJECTS
  // ─────────────────────────────────────────────────────────────────────────
  const projects = generated.projects?.length ? generated.projects : profile.projects;
  if (projects && projects.length > 0) {
    sectionHeading("Projects");
    projects.forEach(proj => {
      ensureSpace(14);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...COLORS.sectionTitle);
      doc.text(proj.title || "Project", MARGIN_X, y);
      y += 4.5;

      if (proj.techStack) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.setTextColor(...COLORS.accent);
        doc.text(`Tech: ${proj.techStack}`, MARGIN_X, y);
        y += 4;
      }
      if (proj.description) {
        proj.description.split(/\n|(?<=\.)\s+/).filter(Boolean).forEach(line => {
          bullet(line.trim());
        });
      }
      if (proj.link) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.muted);
        doc.text(proj.link, MARGIN_X + 3, y);
        y += 3.5;
      }
      y += 2;
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CERTIFICATIONS
  // ─────────────────────────────────────────────────────────────────────────
  const certs: string[] = generated.certifications?.length
    ? generated.certifications
    : profile.certifications
    ? profile.certifications.split(/\n|,/).map(s => s.trim()).filter(Boolean)
    : [];

  if (certs.length > 0) {
    sectionHeading("Certifications");
    certs.forEach(c => bullet(c));
    y += 1;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // ACHIEVEMENTS
  // ─────────────────────────────────────────────────────────────────────────
  const achievements: string[] = generated.achievements?.length
    ? generated.achievements
    : profile.achievements
    ? profile.achievements.split(/\n|,/).map(s => s.trim()).filter(Boolean)
    : [];

  if (achievements.length > 0) {
    sectionHeading("Achievements & Awards");
    achievements.forEach(a => bullet(a));
    y += 1;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // LANGUAGES
  // ─────────────────────────────────────────────────────────────────────────
  if (profile.languages) {
    sectionHeading("Languages");
    wrappedText(profile.languages, 9);
    y += 1;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SAVE
  // ─────────────────────────────────────────────────────────────────────────
  const filename = `${(profile.name || "Resume").replace(/\s+/g, "_")}_Resume.pdf`;
  doc.save(filename);
}
