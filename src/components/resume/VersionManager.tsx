import React, { useState, useEffect } from "react";
import { ResumeVersion, ResumeProfile, GeneratedResume, TemplateId } from "./types";
import { Save, FolderOpen, Clock, Trash2 } from "lucide-react";

interface Props {
  currentProfile: ResumeProfile;
  currentGenerated: GeneratedResume | null;
  currentTemplateId: TemplateId;
  onLoadVersion: (v: ResumeVersion) => void;
}

export default function VersionManager({ currentProfile, currentGenerated, currentTemplateId, onLoadVersion }: Props) {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [saveName, setSaveName] = useState("");
  const [showList, setShowList] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("resumeVersions");
      if (saved) setVersions(JSON.parse(saved));
    } catch (e) {}
  }, []);

  const saveCurrent = () => {
    if (!saveName.trim()) return;
    const newVersion: ResumeVersion = {
      id: Date.now().toString(),
      name: saveName.trim(),
      createdAt: new Date().toISOString(),
      profile: currentProfile,
      generated: currentGenerated,
      templateId: currentTemplateId,
      atsScore: null,
    };
    const updated = [newVersion, ...versions];
    setVersions(updated);
    localStorage.setItem("resumeVersions", JSON.stringify(updated));
    setSaveName("");
  };

  const deleteVersion = (id: string) => {
    const updated = versions.filter(v => v.id !== id);
    setVersions(updated);
    localStorage.setItem("resumeVersions", JSON.stringify(updated));
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">Versions</h3>
        <button onClick={() => setShowList(!showList)} className="text-gray-500 hover:text-violet-600 transition-colors">
           <FolderOpen size={18} />
        </button>
      </div>

      <div className="flex gap-2">
        <input 
          value={saveName} 
          onChange={(e) => setSaveName(e.target.value)}
          placeholder="e.g. Software Engineer Resume"
          className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-violet-400"
        />
        <button 
          onClick={saveCurrent}
          disabled={!saveName.trim()}
          className="px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-medium disabled:opacity-50 hover:bg-gray-800 flex items-center gap-2"
        >
          <Save size={16} /> Save
        </button>
      </div>

      {showList && versions.length > 0 && (
        <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
          {versions.map(v => (
            <div key={v.id} className="p-3 border border-gray-100 rounded-xl hover:bg-gray-50 flex items-center justify-between group transition-colors">
              <button onClick={() => onLoadVersion(v)} className="flex-1 text-left">
                 <p className="font-medium text-sm text-gray-800">{v.name}</p>
                 <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5"><Clock size={10}/> {new Date(v.createdAt).toLocaleDateString()}</p>
              </button>
              <button onClick={() => deleteVersion(v.id)} className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
