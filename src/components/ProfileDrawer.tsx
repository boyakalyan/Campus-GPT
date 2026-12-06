"use client";

import { useState, useEffect, useRef, ChangeEvent } from "react";
import {
  User,
  X,
  LogOut,
  Calendar,
  GraduationCap,
  Award,
  Download,
  ChevronRight,
  Sun,
  Moon,
  Globe,
  Pencil,
  Save,
  ArrowLeft,
  Camera,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";

const PROFILE_KEY = "studentProfile";

type Profile = {
  fullName: string;
  regNo: string;
  year: string;
  branch: string;
  section: string;
  cgpa: string;
  attendance: string;
  backlogs: string;
  semester: string;
  photo: string; // base64 data URL or ""
};

const DEFAULT_PROFILE: Profile = {
  fullName: "",
  regNo: "",
  year: "",
  branch: "",
  section: "",
  cgpa: "",
  attendance: "",
  backlogs: "",
  semester: "",
  photo: "",
};

function loadProfile(): Profile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

// Shared input style helper
function inputCls(isDark: boolean) {
  return `w-full px-3 py-2 rounded-xl text-sm outline-none border transition focus:ring-2 focus:ring-violet-500 ${
    isDark
      ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500"
      : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400"
  }`;
}

export default function ProfileDrawer() {
  const { user } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [language, setLanguage] = useState<"EN" | "TE">("EN");
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [draft, setDraft] = useState<Profile>(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  // Display name: prefer saved fullName, then Firebase displayName, then "Student"
  const displayName = profile.fullName || user?.displayName || "Student";

  useEffect(() => {
    setIsDark(localStorage.getItem("darkMode") === "true");
    const p = loadProfile();
    setProfile(p);
    setDraft(p);
  }, []);

  const openDrawer = () => {
    setIsEditing(false);
    setIsOpen(true);
  };

  const closeDrawer = () => {
    setIsOpen(false);
    setIsEditing(false);
  };

  const startEdit = () => {
    setDraft({ ...profile });
    setSaved(false);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft({ ...profile });
    setIsEditing(false);
  };

  const saveProfile = () => {
    const updated = { ...draft };
    setProfile(updated);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setIsEditing(false);
    }, 800);
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((d) => ({ ...d, photo: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleField = (key: keyof Profile, value: string) => {
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("darkMode", next.toString());
    document.documentElement.classList.toggle("dark", next);
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  // ─── Derived display helpers ───────────────────────────────────────────────
  const yearBranchLine = [
    profile.year && `${profile.year} Year`,
    profile.branch,
    profile.section && `Section ${profile.section}`,
  ]
    .filter(Boolean)
    .join(" • ") || "Not Set";

  const academicItems = [
    { label: "CGPA", value: profile.cgpa || "-" },
    { label: "Attendance", value: profile.attendance ? `${profile.attendance}%` : "-" },
    { label: "Backlogs", value: profile.backlogs || "-" },
    { label: "Semester", value: profile.semester ? `Sem ${profile.semester}` : "-" },
  ];

  const quickActions = [
    { icon: Calendar, label: "Timetable" },
    { icon: GraduationCap, label: "Attendance" },
    { icon: Award, label: "Results" },
    { icon: Download, label: "Download ID Card" },
  ];

  const db = isDark; // shorthand

  // ─── JSX ───────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Trigger Button ── */}
      <button
        onClick={openDrawer}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition hover:shadow-md ${
          db
            ? "border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-200"
            : "border-gray-200 bg-white hover:bg-gray-50 text-gray-700 shadow-sm"
        }`}
      >
        {profile.photo ? (
          <img
            src={profile.photo}
            alt="avatar"
            className="w-7 h-7 rounded-full object-cover"
          />
        ) : (
          <div className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center">
            <User size={15} />
          </div>
        )}
        <span className="text-xs font-medium hidden sm:block">{displayName}</span>
      </button>

      {/* ── Backdrop ── */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={closeDrawer}
        />
      )}

      {/* ── Slide-over Drawer ── */}
      <div
        className={`fixed top-0 right-0 h-full w-80 z-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        } ${db ? "bg-gray-900 border-l border-gray-800 text-white" : "bg-white border-l border-gray-100 text-gray-900"}`}
      >
        {/* Drawer Header */}
        <div className={`p-4 border-b flex items-center justify-between shrink-0 ${db ? "border-gray-800" : "border-gray-100"}`}>
          {isEditing ? (
            <button
              onClick={cancelEdit}
              className={`flex items-center gap-1.5 text-sm font-medium ${db ? "text-gray-300 hover:text-white" : "text-gray-600 hover:text-gray-900"}`}
            >
              <ArrowLeft size={16} /> Back
            </button>
          ) : (
            <h2 className="font-semibold">Student Profile</h2>
          )}
          <button
            onClick={closeDrawer}
            className={`p-1.5 rounded-lg transition ${db ? "hover:bg-gray-800" : "hover:bg-gray-100"}`}
          >
            <X size={18} />
          </button>
        </div>

        {/* ── VIEW mode ── */}
        {!isEditing && (
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
            {/* Avatar + name */}
            <div className="flex flex-col items-center text-center">
              {profile.photo ? (
                <img
                  src={profile.photo}
                  alt="profile"
                  className="w-20 h-20 rounded-full object-cover mb-3 shadow border-2 border-white"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center mb-3 shadow-sm border-2 border-white">
                  <User size={32} />
                </div>
              )}
              <h3 className="font-bold text-lg">{displayName}</h3>
              <p className={`text-sm mt-0.5 ${db ? "text-gray-400" : "text-gray-500"}`}>{yearBranchLine}</p>
              {profile.regNo && (
                <p className={`text-xs mt-1 px-2 py-0.5 rounded-md ${db ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-600"}`}>
                  Reg: {profile.regNo}
                </p>
              )}
            </div>

            {/* Edit Profile button — prominent */}
            <button
              onClick={startEdit}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium bg-violet-600 hover:bg-violet-700 text-white transition"
            >
              <Pencil size={15} /> Edit Profile
            </button>

            {/* Academic Info */}
            <div>
              <h4 className={`text-xs font-semibold uppercase tracking-wider mb-3 ${db ? "text-gray-500" : "text-gray-400"}`}>
                Academic Info
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {academicItems.map((item) => (
                  <div
                    key={item.label}
                    className={`p-3 rounded-xl border ${db ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-100"}`}
                  >
                    <div className="text-xs text-gray-500 mb-1">{item.label}</div>
                    <div className="font-semibold">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div>
              <h4 className={`text-xs font-semibold uppercase tracking-wider mb-2 ${db ? "text-gray-500" : "text-gray-400"}`}>
                Quick Actions
              </h4>
              <div className="space-y-1">
                {quickActions.map((action, i) => (
                  <button
                    key={i}
                    className={`w-full flex items-center justify-between p-3 rounded-xl text-sm transition ${
                      db ? "hover:bg-gray-800 text-gray-300" : "hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <action.icon size={16} className={db ? "text-gray-500" : "text-gray-400"} />
                      {action.label}
                    </div>
                    <ChevronRight size={14} className={db ? "text-gray-600" : "text-gray-300"} />
                  </button>
                ))}
              </div>
            </div>

            {/* Preferences */}
            <div>
              <h4 className={`text-xs font-semibold uppercase tracking-wider mb-2 ${db ? "text-gray-500" : "text-gray-400"}`}>
                Preferences
              </h4>
              <div className="space-y-2">
                <div className={`flex items-center justify-between p-3 rounded-xl border ${db ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-100"}`}>
                  <div className="flex items-center gap-3 text-sm">
                    {db ? <Moon size={16} className="text-violet-400" /> : <Sun size={16} className="text-violet-600" />}
                    Theme
                  </div>
                  <button
                    onClick={toggleDark}
                    className="text-xs font-medium text-violet-600 dark:text-violet-400 px-3 py-1 bg-violet-100 dark:bg-violet-900/30 rounded-lg"
                  >
                    {db ? "Dark" : "Light"}
                  </button>
                </div>
                <div className={`flex items-center justify-between p-3 rounded-xl border ${db ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-100"}`}>
                  <div className="flex items-center gap-3 text-sm">
                    <Globe size={16} className={db ? "text-gray-400" : "text-gray-500"} />
                    Language
                  </div>
                  <button
                    onClick={() => setLanguage((l) => (l === "EN" ? "TE" : "EN"))}
                    className="text-xs font-medium px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-lg"
                  >
                    {language}
                  </button>
                </div>
              </div>
            </div>

            {/* Logout */}
            <div className="pb-2">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 transition"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          </div>
        )}

        {/* ── EDIT mode ── */}
        {isEditing && (
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
            {/* Photo upload */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative">
                {draft.photo ? (
                  <img
                    src={draft.photo}
                    alt="preview"
                    className="w-20 h-20 rounded-full object-cover shadow border-2 border-white"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center shadow-sm border-2 border-white">
                    <User size={32} />
                  </div>
                )}
                <button
                  onClick={() => photoRef.current?.click()}
                  className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-violet-600 text-white flex items-center justify-center shadow hover:bg-violet-700 transition"
                >
                  <Camera size={13} />
                </button>
              </div>
              <input
                ref={photoRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
              <p className={`text-xs ${db ? "text-gray-500" : "text-gray-400"}`}>Tap camera to change photo</p>
            </div>

            {/* Form fields */}
            <div className="flex flex-col gap-3">
              <div>
                <label className={`text-xs font-medium mb-1 block ${db ? "text-gray-400" : "text-gray-500"}`}>Full Name</label>
                <input
                  className={inputCls(db)}
                  placeholder="e.g. Abhishek Kumar"
                  value={draft.fullName}
                  onChange={(e) => handleField("fullName", e.target.value)}
                />
              </div>

              <div>
                <label className={`text-xs font-medium mb-1 block ${db ? "text-gray-400" : "text-gray-500"}`}>Register Number</label>
                <input
                  className={inputCls(db)}
                  placeholder="e.g. 2101012345678"
                  value={draft.regNo}
                  onChange={(e) => handleField("regNo", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-xs font-medium mb-1 block ${db ? "text-gray-400" : "text-gray-500"}`}>Year</label>
                  <select
                    className={inputCls(db)}
                    value={draft.year}
                    onChange={(e) => handleField("year", e.target.value)}
                  >
                    <option value="">Select</option>
                    {["1st", "2nd", "3rd", "4th"].map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`text-xs font-medium mb-1 block ${db ? "text-gray-400" : "text-gray-500"}`}>Section</label>
                  <input
                    className={inputCls(db)}
                    placeholder="e.g. A"
                    value={draft.section}
                    onChange={(e) => handleField("section", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={`text-xs font-medium mb-1 block ${db ? "text-gray-400" : "text-gray-500"}`}>Branch</label>
                <select
                  className={inputCls(db)}
                  value={draft.branch}
                  onChange={(e) => handleField("branch", e.target.value)}
                >
                  <option value="">Select Branch</option>
                  {["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "AIDS", "AIML", "CSD", "Other"].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`text-xs font-medium mb-1 block ${db ? "text-gray-400" : "text-gray-500"}`}>Current Semester</label>
                <select
                  className={inputCls(db)}
                  value={draft.semester}
                  onChange={(e) => handleField("semester", e.target.value)}
                >
                  <option value="">Select</option>
                  {["1", "2", "3", "4", "5", "6", "7", "8"].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-xs font-medium mb-1 block ${db ? "text-gray-400" : "text-gray-500"}`}>CGPA</label>
                  <input
                    className={inputCls(db)}
                    placeholder="e.g. 8.5"
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={draft.cgpa}
                    onChange={(e) => handleField("cgpa", e.target.value)}
                  />
                </div>
                <div>
                  <label className={`text-xs font-medium mb-1 block ${db ? "text-gray-400" : "text-gray-500"}`}>Attendance %</label>
                  <input
                    className={inputCls(db)}
                    placeholder="e.g. 82"
                    type="number"
                    min="0"
                    max="100"
                    value={draft.attendance}
                    onChange={(e) => handleField("attendance", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={`text-xs font-medium mb-1 block ${db ? "text-gray-400" : "text-gray-500"}`}>Backlogs</label>
                <input
                  className={inputCls(db)}
                  placeholder="e.g. 0"
                  type="number"
                  min="0"
                  value={draft.backlogs}
                  onChange={(e) => handleField("backlogs", e.target.value)}
                />
              </div>
            </div>

            {/* Save / Cancel */}
            <div className="flex gap-2 pt-1 pb-4">
              <button
                onClick={cancelEdit}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition ${
                  db ? "border-gray-700 text-gray-300 hover:bg-gray-800" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                Cancel
              </button>
              <button
                onClick={saveProfile}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition ${
                  saved
                    ? "bg-green-500 text-white"
                    : "bg-violet-600 hover:bg-violet-700 text-white"
                }`}
              >
                <Save size={15} /> {saved ? "Saved!" : "Save"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
