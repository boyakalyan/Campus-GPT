"use client";

import { useState } from "react";
import { Briefcase, ExternalLink, Award, Building2, Search, Loader2, Sparkles, MapPin, CheckCircle2, ShieldCheck } from "lucide-react";

type AIResult = {
  content: string;
  provider?: string;
};

const trustedPlatforms = [
  { name: "Internshala", tag: "Free Internships", url: "https://internshala.com" },
  { name: "LinkedIn Jobs", tag: "Entry-Level Jobs", url: "https://linkedin.com/jobs" },
  { name: "Coursera Free", tag: "Courses & Certs", url: "https://coursera.org" },
  { name: "Google Certificates", tag: "Career Certs", url: "https://grow.google/certificates" },
  { name: "Microsoft Learn", tag: "Cloud & AI Certs", url: "https://learn.microsoft.com" },
  { name: "AWS Training", tag: "AWS Cloud Certs", url: "https://aws.amazon.com/training" },
  { name: "freeCodeCamp", tag: "Full Stack & Web", url: "https://freecodecamp.org" },
  { name: "NPTEL / Swayam", tag: "Govt Certificates", url: "https://nptel.ac.in" },
];

const quickTopics = [
  "Frontend Web Dev (React, HTML, CSS)",
  "Python & Data Science",
  "Java & Backend Engineering",
  "UI/UX Design & Figma",
  "AWS & Cloud Computing",
  "Cybersecurity & Networking",
];

export default function CareerHubPage() {
  const [skills, setSkills] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIResult | null>(null);
  const [cache, setCache] = useState<Record<string, AIResult>>({});

  const renderContentWithLinks = (text: string) => {
    // Regex to find http or https URLs
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);

    return parts.map((part, index) => {
      if (part.match(urlRegex)) {
        let cleanUrl = part;
        let trailing = '';
        
        // Remove trailing punctuation that might get caught in the URL regex
        const match = part.match(/^(.*?)([\.,\)]+)$/);
        if (match) {
          cleanUrl = match[1];
          trailing = match[2];
        }

        let isExactApply = false;
        try {
          const urlObj = new URL(cleanUrl);
          const path = urlObj.pathname.replace(/\/$/, ""); // remove trailing slash
          
          // It's a general page if path is empty, /, or just general categories
          const isGeneral = !path || path === "" || path === "/" || path === "/jobs" || path === "/internships" || path === "/search";
          
          if (!isGeneral) {
            // It has a deeper path, likely an exact listing or details page
            const lowerUrl = cleanUrl.toLowerCase();
            isExactApply = lowerUrl.includes('internshala.com/internship/') || 
                           lowerUrl.includes('linkedin.com/jobs/view/') || 
                           lowerUrl.includes('/job/') ||
                           lowerUrl.includes('/apply') ||
                           lowerUrl.includes('unstop.com/opportunity/') ||
                           lowerUrl.includes('unstop.com/internships/') ||
                           lowerUrl.includes('wellfound.com/jobs/') ||
                           path.length > 15; // deep link fallback for specific roles/certs
          }
        } catch (e) {
          // invalid URL parsing, default to false (Visit Website)
        }
                        
        const textLabel = isExactApply ? '🔗 Apply Now ↗' : '🌐 Visit Website ↗';
        
        return (
          <span key={index}>
            <span className="block my-3">
              <a 
                href={cleanUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-medium bg-blue-50 hover:bg-blue-100 border border-blue-200 px-4 py-2 rounded-lg transition-colors shadow-sm no-underline"
              >
                {textLabel}
              </a>
            </span>
            {trailing}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  async function handleFind(skillQuery?: string) {
    const query = skillQuery || skills;
    if (!query.trim() || loading) return;

    const normalizedQuery = query.trim().toLowerCase();
    
    // Unnecessary re-fetching prevention (cache)
    if (cache[normalizedQuery]) {
      setResult(cache[normalizedQuery]);
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `Here are my skills / interests: ${query}. Please provide relevant free certificates, free/verified internships, recommended entry-level jobs, and a quick roadmap according to your rules.`,
            },
          ],
          mode: "career",
        }),
      });

      const data = await res.json();
      const newResult = {
        content: data.content || data.error || "No response received",
        provider: data.provider,
      };
      
      setResult(newResult);
      if (!data.error) {
        setCache(prev => ({ ...prev, [normalizedQuery]: newResult }));
      }
    } catch (err) {
      setResult({
        content: "Error connecting to Career Hub AI. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold mb-4 text-emerald-100">
            <ShieldCheck size={14} /> 100% Genuine & Verified Opportunities
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">CampusGPT Career Hub</h1>
          <p className="mt-2 text-emerald-100 text-sm leading-relaxed">
            Your dedicated assistant for genuine entry-level jobs, free/verified internships, and free certification programs from top official platforms.
          </p>
        </div>
      </div>

      {/* Trusted Platform Badges */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Verified Platforms Only</h2>
        <div className="flex flex-wrap gap-2">
          {trustedPlatforms.map((p, i) => (
            <a
              key={i}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-700 hover:border-emerald-500 hover:text-emerald-700 hover:shadow-sm transition"
            >
              <span>{p.name}</span>
              <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md font-medium">{p.tag}</span>
              <ExternalLink size={12} className="text-gray-400" />
            </a>
          ))}
        </div>
      </div>

      {/* Search Input Box */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <label className="block text-sm font-semibold text-gray-800 mb-2">
          Enter Your Skills, Field, or Interests
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
            <input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleFind();
              }}
              placeholder="e.g. React, Python, Data Science, Cyber Security, Mechanical Engineering..."
              className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
            />
          </div>
          <button
            onClick={() => handleFind()}
            disabled={loading || !skills.trim()}
            className="px-7 py-3 bg-emerald-600 text-white font-medium rounded-xl text-sm hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2 transition shrink-0"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            <span>Find Opportunities</span>
          </button>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="mt-4 flex flex-wrap gap-2 items-center">
          <span className="text-xs text-gray-400 font-medium">Quick suggestions:</span>
          {quickTopics.map((topic, i) => (
            <button
              key={i}
              onClick={() => {
                setSkills(topic);
                handleFind(topic);
              }}
              className="text-xs px-3 py-1 bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-full text-gray-600 transition"
            >
              + {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
          <Loader2 size={36} className="animate-spin text-emerald-600 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-800">🔍 Finding internships...</h3>
          <p className="text-xs text-gray-500 mt-1">Filtering verified internships, free certificates, and entry-level jobs.</p>
        </div>
      )}

      {/* AI Search Output */}
      {result && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-lg">
              <CheckCircle2 size={22} className="text-emerald-600" />
              <span>Tailored Career Recommendations</span>
            </div>
          </div>

          <div className="prose prose-emerald max-w-none text-sm text-gray-800 leading-relaxed whitespace-pre-wrap font-sans">
            {renderContentWithLinks(result.content)}
          </div>
        </div>
      )}
    </div>
  );
}
