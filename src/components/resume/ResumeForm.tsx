import React from "react";
import { ResumeProfile, FORM_STEPS, Project, Experience } from "./types";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  profile: ResumeProfile;
  setProfile: (p: ResumeProfile) => void;
  currentStep: number;
}

export default function ResumeForm({ profile, setProfile, currentStep }: Props) {
  const updateField = (field: keyof ResumeProfile, value: any) => {
    setProfile({ ...profile, [field]: value });
  };

  const addProject = () => {
    const newProject: Project = { id: Date.now().toString(), title: "", description: "", techStack: "", link: "" };
    updateField("projects", [...profile.projects, newProject]);
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    updateField("projects", profile.projects.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const removeProject = (id: string) => {
    updateField("projects", profile.projects.filter(p => p.id !== id));
  };

  const addExperience = () => {
    const newExp: Experience = { id: Date.now().toString(), company: "", role: "", duration: "", description: "" };
    updateField("experience", [...profile.experience, newExp]);
  };

  const updateExperience = (id: string, field: keyof Experience, value: string) => {
    updateField("experience", profile.experience.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const removeExperience = (id: string) => {
    updateField("experience", profile.experience.filter(e => e.id !== id));
  };

  if (currentStep === 1) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-800 border-b pb-2">Personal Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Full Name" value={profile.name} onChange={(v) => updateField("name", v)} />
          <Input label="Email" type="email" value={profile.email} onChange={(v) => updateField("email", v)} />
          <Input label="Phone" value={profile.phone} onChange={(v) => updateField("phone", v)} />
          <Input label="Location" value={profile.location} onChange={(v) => updateField("location", v)} />
          <Input label="LinkedIn URL" value={profile.linkedin} onChange={(v) => updateField("linkedin", v)} />
          <Input label="GitHub URL" value={profile.github} onChange={(v) => updateField("github", v)} />
          <Input label="Portfolio URL" value={profile.portfolio} onChange={(v) => updateField("portfolio", v)} />
        </div>
      </div>
    );
  }

  if (currentStep === 2) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-800 border-b pb-2">Education</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Degree (e.g., B.E., B.Tech)" value={profile.degree} onChange={(v) => updateField("degree", v)} />
          <Input label="Branch/Major" value={profile.branch} onChange={(v) => updateField("branch", v)} />
          <Input label="University/College" value={profile.university} onChange={(v) => updateField("university", v)} />
          <Input label="CGPA / Percentage" value={profile.cgpa} onChange={(v) => updateField("cgpa", v)} />
          <Input label="Graduation Year" value={profile.graduationYear} onChange={(v) => updateField("graduationYear", v)} />
        </div>
      </div>
    );
  }

  if (currentStep === 3) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-800 border-b pb-2">Skills</h3>
        <Textarea label="Technical Skills (Comma separated)" value={profile.technicalSkills} onChange={(v) => updateField("technicalSkills", v)} placeholder="e.g. React, Node.js, Python, SQL" />
        <Textarea label="Soft Skills (Comma separated)" value={profile.softSkills} onChange={(v) => updateField("softSkills", v)} placeholder="e.g. Communication, Leadership, Agile" />
      </div>
    );
  }

  if (currentStep === 4) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
           <h3 className="font-semibold text-gray-800">Projects</h3>
           <button onClick={addProject} className="text-sm flex items-center gap-1 text-violet-600 hover:text-violet-700 bg-violet-50 px-2 py-1 rounded-md"><Plus size={14}/> Add Project</button>
        </div>
        {profile.projects.length === 0 && <p className="text-sm text-gray-500 italic">No projects added yet.</p>}
        {profile.projects.map((proj, i) => (
          <div key={proj.id} className="p-4 border border-gray-100 rounded-xl bg-gray-50 space-y-3 relative">
            <button onClick={() => removeProject(proj.id)} className="absolute top-3 right-3 text-red-400 hover:text-red-600"><Trash2 size={16}/></button>
            <h4 className="font-medium text-sm text-gray-700">Project {i + 1}</h4>
            <div className="grid grid-cols-2 gap-3">
               <Input label="Title" value={proj.title} onChange={(v) => updateProject(proj.id, "title", v)} />
               <Input label="Link (Optional)" value={proj.link} onChange={(v) => updateProject(proj.id, "link", v)} />
            </div>
            <Input label="Tech Stack used" value={proj.techStack} onChange={(v) => updateProject(proj.id, "techStack", v)} />
            <Textarea label="Description / Your Contribution" value={proj.description} onChange={(v) => updateProject(proj.id, "description", v)} />
          </div>
        ))}
      </div>
    );
  }

  if (currentStep === 5) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
           <h3 className="font-semibold text-gray-800">Experience / Internships</h3>
           <button onClick={addExperience} className="text-sm flex items-center gap-1 text-violet-600 hover:text-violet-700 bg-violet-50 px-2 py-1 rounded-md"><Plus size={14}/> Add Experience</button>
        </div>
        {profile.experience.length === 0 && <p className="text-sm text-gray-500 italic">No experience added yet.</p>}
        {profile.experience.map((exp, i) => (
          <div key={exp.id} className="p-4 border border-gray-100 rounded-xl bg-gray-50 space-y-3 relative">
            <button onClick={() => removeExperience(exp.id)} className="absolute top-3 right-3 text-red-400 hover:text-red-600"><Trash2 size={16}/></button>
            <h4 className="font-medium text-sm text-gray-700">Experience {i + 1}</h4>
            <div className="grid grid-cols-2 gap-3">
               <Input label="Company / Organization" value={exp.company} onChange={(v) => updateExperience(exp.id, "company", v)} />
               <Input label="Role / Title" value={exp.role} onChange={(v) => updateExperience(exp.id, "role", v)} />
            </div>
            <Input label="Duration (e.g. Jun 2023 - Aug 2023)" value={exp.duration} onChange={(v) => updateExperience(exp.id, "duration", v)} />
            <Textarea label="Description / Responsibilities" value={exp.description} onChange={(v) => updateExperience(exp.id, "description", v)} />
          </div>
        ))}
      </div>
    );
  }

  if (currentStep === 6) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-800 border-b pb-2">Extras</h3>
        <Textarea label="Certifications" value={profile.certifications} onChange={(v) => updateField("certifications", v)} placeholder="AWS Cloud Practitioner, Coursera Deep Learning..." />
        <Textarea label="Achievements / Awards" value={profile.achievements} onChange={(v) => updateField("achievements", v)} placeholder="1st place in Hackathon, Top 10% in class..." />
        <Input label="Languages" value={profile.languages} onChange={(v) => updateField("languages", v)} placeholder="English, Hindi, Telugu..." />
      </div>
    );
  }

  if (currentStep === 7) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-800 border-b pb-2">Target Role & AI Optimization</h3>
        <p className="text-sm text-gray-600 mb-2">Provide your target role and optionally paste the Job Description. The AI will tailor your resume for this specific job.</p>
        <Input label="Target Role (Required)" value={profile.targetRole} onChange={(v) => updateField("targetRole", v)} placeholder="e.g. Frontend Developer, Machine Learning Engineer" />
        <Textarea label="Job Description (Optional, for better ATS matching)" value={profile.jobDescription} onChange={(v) => updateField("jobDescription", v)} placeholder="Paste the full job description here..." rows={6} />
      </div>
    );
  }

  return null;
}

function Input({ label, value, onChange, type = "text", placeholder = "" }: { label: string, value: string, onChange: (v: string) => void, type?: string, placeholder?: string }) {
  return (
    <div>
      <label className="text-xs text-gray-500 font-medium mb-1 block">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all bg-white" />
    </div>
  );
}

function Textarea({ label, value, onChange, placeholder = "", rows = 3 }: { label: string, value: string, onChange: (v: string) => void, placeholder?: string, rows?: number }) {
  return (
    <div>
      <label className="text-xs text-gray-500 font-medium mb-1 block">{label}</label>
      <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all bg-white resize-y" />
    </div>
  );
}
