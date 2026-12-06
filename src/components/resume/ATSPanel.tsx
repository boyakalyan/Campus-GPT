import React from "react";
import { ATSScore } from "./types";
import { getScoreColor, getScoreBg } from "./atsScorer";
import { clsx } from "clsx";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";

export default function ATSPanel({ score }: { score: ATSScore | null }) {
  if (!score) return null;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800">ATS Analysis</h3>
        <div className={clsx("px-3 py-1 rounded-full font-bold text-lg border", getScoreColor(score.total), getScoreBg(score.total))}>
          {score.total}/100
        </div>
      </div>

      <div className="space-y-3">
        <ScoreBar label="Keyword Match" value={score.keyword} max={30} />
        <ScoreBar label="Skills Match" value={score.skills} max={25} />
        <ScoreBar label="Role Relevance" value={score.relevance} max={20} />
        <ScoreBar label="Formatting" value={score.formatting} max={15} />
        <ScoreBar label="Readability" value={score.readability} max={10} />
      </div>

      {score.missingKeywords.length > 0 && (
        <div className="pt-3 border-t">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
            <AlertCircle size={14} className="text-amber-500" /> Missing Keywords
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {score.missingKeywords.map(kw => (
              <span key={kw} className="px-2 py-0.5 bg-red-50 text-red-700 rounded text-[11px] border border-red-100">{kw}</span>
            ))}
          </div>
        </div>
      )}

      {score.matchedKeywords.length > 0 && (
        <div className="pt-3 border-t">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
            <CheckCircle2 size={14} className="text-emerald-500" /> Matched Keywords
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {score.matchedKeywords.map(kw => (
              <span key={kw} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[11px] border border-emerald-100">{kw}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ScoreBar({ label, value, max }: { label: string, value: number, max: number }) {
  const percentage = (value / max) * 100;
  const color = percentage >= 80 ? "bg-emerald-500" : percentage >= 50 ? "bg-yellow-500" : "bg-red-500";
  
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-gray-500">{value}/{max}</span>
      </div>
      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={clsx("h-full rounded-full", color)} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
}
