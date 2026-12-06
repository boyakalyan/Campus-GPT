import React from "react";
import { ResumeProfile, GeneratedResume, TemplateConfig } from "./types";
import { clsx } from "clsx";

interface Props {
  profile: ResumeProfile;
  generated: GeneratedResume | null;
  template: TemplateConfig;
}

export default function ResumePreview({ profile, generated, template }: Props) {
  // If not generated yet, show a placeholder based on profile data
  const data = generated ? {
      name: profile.name,
      role: profile.targetRole,
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
      linkedin: profile.linkedin,
      github: profile.github,
      portfolio: profile.portfolio,
      summary: generated.summary,
      skills: generated.skills,
      projects: generated.projects,
      experience: generated.experience,
      education: profile.university ? {
          degree: profile.degree,
          branch: profile.branch,
          university: profile.university,
          cgpa: profile.cgpa,
          year: profile.graduationYear
      } : null,
      certifications: generated.certifications,
      achievements: generated.achievements,
      languages: profile.languages
  } : {
      name: profile.name || "Your Name",
      role: profile.targetRole || "Target Role",
      email: profile.email || "email@example.com",
      phone: profile.phone || "+91 9876543210",
      location: profile.location || "City, Country",
      linkedin: profile.linkedin,
      github: profile.github,
      portfolio: profile.portfolio,
      summary: "Your professional summary will appear here once generated. It will be optimized based on your target role and job description.",
      skills: profile.technicalSkills ? profile.technicalSkills.split(",") : ["Skill 1", "Skill 2"],
      projects: profile.projects.length > 0 ? profile.projects : [],
      experience: profile.experience.length > 0 ? profile.experience : [],
      education: profile.university ? {
        degree: profile.degree,
        branch: profile.branch,
        university: profile.university,
        cgpa: profile.cgpa,
        year: profile.graduationYear
      } : null,
      certifications: profile.certifications ? profile.certifications.split("\n") : [],
      achievements: profile.achievements ? profile.achievements.split("\n") : [],
      languages: profile.languages
  };

  const Header = () => {
    if (template.headerStyle === "split") {
       return (
         <div className="flex justify-between items-start border-b pb-4 mb-4" style={{ borderColor: template.showDividers ? '#e5e7eb' : 'transparent' }}>
            <div>
               <h1 className={clsx("font-bold", template.fontScale === 'sm' ? "text-2xl" : "text-3xl")}>{data.name}</h1>
               <p className={clsx("font-medium mt-1", template.accentColor)}>{data.role}</p>
            </div>
            <div className="text-right text-sm text-gray-600 space-y-1">
               {data.email && <p>{data.email}</p>}
               {data.phone && <p>{data.phone}</p>}
               {data.location && <p>{data.location}</p>}
               {data.linkedin && <p>{data.linkedin}</p>}
               {data.github && <p>{data.github}</p>}
            </div>
         </div>
       );
    }
    
    // Default Centered / Left
    const alignClass = template.headerStyle === "centered" ? "text-center" : "text-left";
    return (
        <div className={clsx(alignClass, "border-b pb-4 mb-4")} style={{ borderColor: template.showDividers ? '#e5e7eb' : 'transparent' }}>
           <h1 className={clsx("font-bold", template.fontScale === 'sm' ? "text-2xl" : "text-3xl")}>{data.name}</h1>
           <p className={clsx("font-medium mt-1", template.accentColor)}>{data.role}</p>
           <div className={clsx("text-sm text-gray-600 mt-2 flex flex-wrap gap-x-3 gap-y-1", template.headerStyle === "centered" ? "justify-center" : "")}>
               {data.email && <span>{data.email}</span>}
               {data.phone && <span>• {data.phone}</span>}
               {data.location && <span>• {data.location}</span>}
               {data.linkedin && <span>• {data.linkedin}</span>}
               {data.github && <span>• {data.github}</span>}
               {data.portfolio && <span>• {data.portfolio}</span>}
           </div>
        </div>
    );
  };

  const SectionHeading = ({ title }: { title: string }) => {
      if (template.sectionStyle === "none") {
          return <h2 className={clsx("font-bold uppercase tracking-wider mb-2 mt-4", template.accentColor, template.fontScale === 'sm' ? "text-sm" : "text-base")}>{title}</h2>;
      }
      if (template.sectionStyle === "box") {
          return <h2 className={clsx("font-bold uppercase tracking-wider mb-3 mt-5 px-2 py-1 rounded bg-gray-100", template.accentColor, template.fontScale === 'sm' ? "text-sm" : "text-base")}>{title}</h2>;
      }
      // default underline
      return <h2 className={clsx("font-bold uppercase tracking-wider mb-2 mt-4 border-b pb-1", template.accentColor, template.fontScale === 'sm' ? "text-sm" : "text-base")} style={{ borderColor: template.accentColorHex }}>{title}</h2>;
  };

  const Bullet = () => {
      if (template.bulletStyle === "dot") return <span className="mr-2 text-gray-400">•</span>;
      if (template.bulletStyle === "arrow") return <span className={clsx("mr-2", template.accentColor)}>›</span>;
      if (template.bulletStyle === "square") return <span className={clsx("mr-2 text-[8px] align-middle", template.accentColor)}>■</span>;
      return <span className="mr-2 text-gray-400">-</span>;
  };

  const textSizeClass = template.fontScale === 'sm' ? "text-[11px] leading-relaxed" : template.fontScale === 'lg' ? "text-[13px] leading-relaxed" : "text-[12px] leading-relaxed";
  const spaceClass = template.compactMode ? "space-y-1.5" : "space-y-3";

  return (
    <div className="bg-white text-black p-8 shadow-sm print:shadow-none print:p-0 mx-auto w-full max-w-[21cm] min-h-[29.7cm] font-sans" id="resume-preview-content">
       <Header />
       
       <div className={textSizeClass}>
           {data.summary && (
               <div>
                   <SectionHeading title="Professional Summary" />
                   <p className="text-gray-800">{data.summary}</p>
               </div>
           )}

           {data.skills.length > 0 && (
               <div>
                   <SectionHeading title="Skills" />
                   <div className="flex flex-wrap gap-1.5">
                       {data.skills.map((s, i) => (
                           <span key={i} className="px-2 py-0.5 bg-gray-100 rounded text-gray-800 border border-gray-200">{s}</span>
                       ))}
                   </div>
               </div>
           )}

           {data.experience.length > 0 && (
               <div>
                   <SectionHeading title="Experience" />
                   <div className={spaceClass}>
                       {data.experience.map((exp: any, i: number) => (
                           <div key={i}>
                               <div className="flex justify-between items-baseline font-medium">
                                   <span className="text-gray-900">{exp.role} <span className="text-gray-500 font-normal">at {exp.company}</span></span>
                                   <span className="text-gray-500 text-[11px]">{exp.duration}</span>
                               </div>
                               {exp.description && (
                                   <div className="mt-1 text-gray-700 flex items-start">
                                       <Bullet />
                                       <span className="flex-1">{exp.description}</span>
                                   </div>
                               )}
                           </div>
                       ))}
                   </div>
               </div>
           )}

           {data.projects.length > 0 && (
               <div>
                   <SectionHeading title="Projects" />
                   <div className={spaceClass}>
                       {data.projects.map((proj: any, i: number) => (
                           <div key={i}>
                               <div className="flex justify-between items-baseline font-medium">
                                   <span className="text-gray-900">
                                       {proj.title} 
                                       {proj.link && <a href={proj.link} className="text-blue-500 font-normal ml-2 hover:underline">Link</a>}
                                   </span>
                                   <span className="text-gray-500 text-[11px] font-mono bg-gray-50 px-1 rounded">{proj.techStack}</span>
                               </div>
                               {proj.description && (
                                   <div className="mt-1 text-gray-700 flex items-start">
                                       <Bullet />
                                       <span className="flex-1">{proj.description}</span>
                                   </div>
                               )}
                           </div>
                       ))}
                   </div>
               </div>
           )}

           {data.education && (
               <div>
                   <SectionHeading title="Education" />
                   <div className="flex justify-between items-baseline font-medium">
                       <span className="text-gray-900">{data.education.degree} in {data.education.branch}</span>
                       <span className="text-gray-500 text-[11px]">{data.education.year}</span>
                   </div>
                   <div className="text-gray-700 flex justify-between">
                       <span>{data.education.university}</span>
                       {data.education.cgpa && <span className="text-gray-500">CGPA: {data.education.cgpa}</span>}
                   </div>
               </div>
           )}

           {(data.certifications.length > 0 || data.achievements.length > 0) && (
               <div>
                   <SectionHeading title="Accomplishments" />
                   <div className={spaceClass}>
                       {data.certifications.map((c: string, i: number) => (
                           <div key={`c-${i}`} className="text-gray-700 flex items-start">
                               <Bullet /> <span className="flex-1">{c}</span>
                           </div>
                       ))}
                       {data.achievements.map((a: string, i: number) => (
                           <div key={`a-${i}`} className="text-gray-700 flex items-start">
                               <Bullet /> <span className="flex-1">{a}</span>
                           </div>
                       ))}
                   </div>
               </div>
           )}
       </div>
    </div>
  );
}
