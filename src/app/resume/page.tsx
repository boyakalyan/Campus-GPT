"use client";

import { useState } from "react";
import { FileText, Sparkles, Download, Loader2, ChevronRight, ChevronLeft, AlertCircle, UserCheck } from "lucide-react";
import { generateResumePDF } from "@/components/resume/pdfExport";
import { ResumeProfile, GeneratedResume, TemplateId, ATSScore, DEFAULT_PROFILE, FORM_STEPS, ResumeVersion } from "@/components/resume/types";
import { getTemplate, recommendTemplate } from "@/components/resume/templateEngine";
import { computeATSScore } from "@/components/resume/atsScorer";
import ResumeForm from "@/components/resume/ResumeForm";
import ResumePreview from "@/components/resume/ResumePreview";
import TemplateSelector from "@/components/resume/TemplateSelector";
import ATSPanel from "@/components/resume/ATSPanel";
import VersionManager from "@/components/resume/VersionManager";
import { addRecentActivity } from "@/lib/recentChats";

export default function ResumePage() {
  const [profile, setProfile] = useState<ResumeProfile>(DEFAULT_PROFILE);
  const [generated, setGenerated] = useState<GeneratedResume | null>(null);
  const [templateId, setTemplateId] = useState<TemplateId>("ats");
  const [recommendedId, setRecommendedId] = useState<TemplateId | undefined>();
  const [atsScore, setAtsScore] = useState<ATSScore | null>(null);
  const [jobAnalysis, setJobAnalysis] = useState<any>(null);

  const [step, setStep] = useState(0); // 0 = welcome/import screen
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleNext = () => setStep(s => Math.min(FORM_STEPS.length, s + 1));
  const handlePrev = () => setStep(s => Math.max(1, s - 1));

  // Auto-import from existing CampusGPT student profile
  const importProfile = () => {
    try {
      const stored = localStorage.getItem("studentProfile");
      if (stored) {
        const p = JSON.parse(stored);
        setProfile(prev => {
          const next = { ...prev };
          if (p.fullName)  next.name = p.fullName;
          if (p.branch)    next.branch = p.branch;
          if (p.cgpa)      next.cgpa = p.cgpa;
          if (p.year) {
            const y = p.year.toLowerCase();
            if (y.includes("1"))      next.graduationYear = (new Date().getFullYear() + 3).toString();
            else if (y.includes("2")) next.graduationYear = (new Date().getFullYear() + 2).toString();
            else if (y.includes("3")) next.graduationYear = (new Date().getFullYear() + 1).toString();
            else if (y.includes("4")) next.graduationYear = new Date().getFullYear().toString();
          }
          return next;
        });
      }
    } catch (e) {}
    setStep(1);
  };

  async function generateResume() {
    setLoading(true);
    try {
      addRecentActivity({
        title: "Resume Builder",
        preview: `Generating resume for ${profile.targetRole || "Job"}`,
        iconName: "FileText",
        color: "bg-violet-100 text-violet-600",
        href: "/resume"
      });

      let analysis = null;
      if (profile.jobDescription) {
        const analyzeRes = await fetch("/api/resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "analyze_job", payload: { jobDescription: profile.jobDescription } })
        });
        const analyzeData = await analyzeRes.json();
        if (!analyzeRes.ok || analyzeData.error) {
          throw new Error(
            analyzeData.error || "Unable to analyze the job description. Please try again."
          );
        }
        if (analyzeData.data) {
          analysis = analyzeData.data;
          setJobAnalysis(analysis);
        }
      }

      const genRes = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_resume", payload: { profile, jobAnalysis: analysis, targetRole: profile.targetRole } })
      });
      const genData = await genRes.json();

      if (genData.error) throw new Error(genData.error);

      const newGen: GeneratedResume = genData.data;
      setGenerated(newGen);

      const hasExp = profile.experience.length > 0;
      const rec = recommendTemplate(profile.targetRole, hasExp);
      setRecommendedId(rec);
      setTemplateId(rec);

      const score = computeATSScore(profile, newGen, analysis);
      setAtsScore(score);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate resume. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const handleDownload = async () => {
    if (!generated) return;
    try {
      await generateResumePDF(profile, generated);
    } catch (err: any) {
      console.error("PDF generation failed:", err);
      setError(`PDF generation failed: ${err?.message ?? String(err)}`);
    }
  };

  const handleLoadVersion = (v: ResumeVersion) => {
    setProfile(v.profile);
    setGenerated(v.generated);
    setTemplateId(v.templateId);
    if (v.generated) {
      setAtsScore(computeATSScore(v.profile, v.generated, jobAnalysis));
    }
    if (v.generated) setStep(FORM_STEPS.length);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
      <div className="max-w-[1400px] mx-auto print:max-w-none print:p-0 print:m-0">

        {/* Header - Hidden in Print */}
        <div className="flex items-center justify-between gap-3 mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shadow-sm">
              <FileText size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Resume Builder</h1>
              <p className="text-sm text-gray-500">
                AI-Optimized • ATS-Friendly • Role-Specific
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {step === 0 && (
              <button
                onClick={importProfile}
                className="px-5 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-violet-700 shadow-md shadow-violet-200 transition-all"
              >
                <UserCheck size={18} /> Build Resume from My Profile
              </button>
            )}
            {generated && (
              <button
                onClick={handleDownload}
                className="px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-gray-800 transition-colors shadow-md"
              >
                <Download size={18} /> Download / Save Resume
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 print:block print:gap-0">

          {/* Left Column: Editor & Controls - Hidden in Print */}
          <div className="lg:col-span-5 space-y-6 print:hidden">

            {/* Form Editor */}
            {step === 0 ? (
              <div className="bg-white p-10 rounded-2xl border border-gray-100 shadow-sm text-center flex flex-col items-center justify-center min-h-[400px]">
                <div className="w-20 h-20 bg-violet-50 text-violet-600 rounded-full flex items-center justify-center mb-6">
                  <Sparkles size={32} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Ready to land your dream job?</h2>
                <p className="text-gray-500 mb-8 max-w-sm">We can automatically pull your existing Sathyabama details so you don't have to type them again.</p>

                <button
                  onClick={importProfile}
                  className="w-full max-w-xs py-3.5 bg-violet-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-violet-700 shadow-lg shadow-violet-200 transition-all mb-4"
                >
                  <UserCheck size={18} /> Import My Profile
                </button>
                <button
                  onClick={() => setStep(1)}
                  className="text-sm text-gray-500 hover:text-gray-900 font-medium transition-colors"
                >
                  Start from scratch
                </button>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-xs font-bold">
                      {step}
                    </span>
                    {FORM_STEPS[step - 1].label}
                  </h2>
                  <div className="text-xs text-gray-400 font-medium">Step {step} of {FORM_STEPS.length}</div>
                </div>

                <ResumeForm profile={profile} setProfile={setProfile} currentStep={step} />

                <div className="flex justify-between mt-8 pt-4 border-t">
                  <button
                    onClick={handlePrev}
                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 flex items-center gap-1"
                  >
                    <ChevronLeft size={16} /> Back
                  </button>
                  {step < FORM_STEPS.length ? (
                    <button
                      onClick={handleNext}
                      className="px-5 py-2 bg-violet-50 text-violet-700 rounded-xl text-sm font-medium hover:bg-violet-100 flex items-center gap-1 transition-colors"
                    >
                      Next <ChevronRight size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={generateResume}
                      disabled={loading || !profile.targetRole}
                      className="px-5 py-2 bg-violet-600 text-white rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-violet-700 disabled:opacity-60 transition-all shadow-md shadow-violet-200"
                    >
                      {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                      {loading ? "Optimizing..." : "Generate Resume"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 text-red-700 rounded-xl text-sm font-medium border border-red-100 flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
              </div>
            )}

            {/* Template Selector */}
            {generated && (
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <TemplateSelector currentTemplateId={templateId} onSelect={setTemplateId} recommendedId={recommendedId} />
              </div>
            )}

            {/* ATS Score & Missing Skills */}
            {atsScore && <ATSPanel score={atsScore} />}

            {generated?.recommendedSkillsToLearn && generated.recommendedSkillsToLearn.length > 0 && (
              <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
                <h3 className="font-semibold text-amber-800 text-sm flex items-center gap-2 mb-2">
                  <Sparkles size={16} /> Recommended Skills to Learn
                </h3>
                <p className="text-xs text-amber-700/80 mb-3">
                  Based on your target job, adding these skills in the future will boost your chances. (These were NOT added to the resume)
                </p>
                <div className="flex flex-wrap gap-2">
                  {generated.recommendedSkillsToLearn.map(s => (
                    <span key={s} className="px-2 py-1 bg-white text-amber-700 rounded-lg text-xs font-medium border border-amber-200 shadow-sm">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Version Manager */}
            {step > 0 && (
              <VersionManager
                currentProfile={profile}
                currentGenerated={generated}
                currentTemplateId={templateId}
                onLoadVersion={handleLoadVersion}
              />
            )}

          </div>

          {/* Right Column: Preview Area - Only this shows in Print */}
          <div className="lg:col-span-7 print:col-span-12">
            <div className="sticky top-6">

              <div className="flex justify-between items-center mb-4 print:hidden">
                <h2 className="font-semibold text-gray-800">Live Preview</h2>
                {generated && (
                  <button
                    onClick={handleDownload}
                    className="px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-gray-800 transition-colors shadow-md"
                  >
                    <Download size={16} /> Download PDF
                  </button>
                )}
              </div>

              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-xl print:shadow-none print:border-none print:rounded-none bg-white">
                <ResumePreview profile={profile} generated={generated} template={getTemplate(templateId)} />
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
