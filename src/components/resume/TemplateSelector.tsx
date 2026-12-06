import React from "react";
import { TEMPLATES } from "./templateEngine";
import { TemplateId, TemplateConfig } from "./types";
import { clsx } from "clsx";

interface Props {
  currentTemplateId: TemplateId;
  onSelect: (id: TemplateId) => void;
  recommendedId?: TemplateId;
}

export default function TemplateSelector({ currentTemplateId, onSelect, recommendedId }: Props) {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-800 text-sm">Choose Template</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t.id)}
            className={clsx(
              "p-3 rounded-xl border text-left transition-all relative overflow-hidden group",
              currentTemplateId === t.id
                ? "border-violet-500 bg-violet-50 ring-1 ring-violet-500"
                : "border-gray-200 bg-white hover:border-violet-300 hover:bg-gray-50"
            )}
          >
            {recommendedId === t.id && (
              <span className="absolute top-0 right-0 bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-bl-lg z-10">
                BEST MATCH
              </span>
            )}
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{t.icon}</span>
              <span className="font-medium text-sm text-gray-900 truncate">{t.name}</span>
            </div>
            <p className="text-[10px] text-gray-500 leading-tight line-clamp-2">{t.description}</p>
            <div className="mt-2 flex gap-1">
              <div className="w-full h-1 rounded-full bg-gray-200 overflow-hidden flex">
                 <div className="h-full w-1/3" style={{ backgroundColor: t.accentColorHex }}></div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
