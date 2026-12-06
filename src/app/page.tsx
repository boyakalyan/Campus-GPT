"use client";

import Link from "next/link";
import {
  FileText,
  Mic,
  Briefcase,
  Bot,
  ArrowRight,
  Send,
  MessageSquare,
  Mic as MicIcon,
} from "lucide-react";
import ProfileDrawer from "@/components/ProfileDrawer";
import { useEffect, useState } from "react";
import { RecentActivity, formatTimeAgo } from "@/lib/recentChats";

const features = [
  {
    title: "Build Resume",
    desc: "Create ATS-friendly resume with AI",
    href: "/resume",
    icon: FileText,
    color: "bg-violet-100 text-violet-600",
    arrow: "text-violet-500",
  },
  {
    title: "Mock Interview",
    desc: "Practice AI-powered mock interviews",
    href: "/mock-interview",
    icon: Mic,
    color: "bg-blue-100 text-blue-600",
    arrow: "text-blue-500",
  },
  {
    title: "Career Hub",
    desc: "Genuine jobs, free internships & certificates",
    href: "/career-hub",
    icon: Briefcase,
    color: "bg-emerald-100 text-emerald-600",
    arrow: "text-emerald-500",
  },
  {
    title: "College Assistant",
    desc: "Ask anything about Sathyabama",
    href: "/college-assistant",
    icon: Bot,
    color: "bg-orange-100 text-orange-600",
    arrow: "text-orange-500",
  },
];

const iconMap = {
  FileText: FileText,
  Mic: Mic,
  Bot: Bot,
  Briefcase: Briefcase,
  MessageSquare: MessageSquare,
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function HomePage() {
  const [recentChats, setRecentChats] = useState<RecentActivity[]>([]);

  const loadChats = () => {
    const saved = localStorage.getItem("recentChats");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // update times
        parsed.forEach((c: any) => {
          c.time = formatTimeAgo(c.timestamp);
        });
        setRecentChats(parsed);
      } catch (e) {}
    }
  };

  useEffect(() => {
    loadChats();
    window.addEventListener("recentChatsUpdated", loadChats);
    return () => window.removeEventListener("recentChatsUpdated", loadChats);
  }, []);

  return (
    <div className="min-h-screen p-8 max-w-5xl mx-auto">
      {/* Profile button – top right */}
      <div className="flex justify-end mb-4">
        <ProfileDrawer />
      </div>

      {/* Header motto */}
      <div className="text-center mb-10 mt-2">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-blue-600 bg-clip-text text-transparent leading-tight">
          ENTRY MAY IMPRESS.
        </h1>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-blue-600 bg-clip-text text-transparent leading-tight mt-1">
          EXIT DEFINES... 🔥
        </h1>
      </div>

      {/* Search bar */}
      <div className="max-w-2xl mx-auto mb-12">
        <Link
          href="/chat"
          className="flex items-center gap-3 bg-white border border-gray-200 rounded-2xl px-5 py-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <span className="flex-1 text-gray-400 text-left">Ask anything...</span>
          <MicIcon size={18} className="text-gray-400" />
          <div className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center">
            <Send size={16} className="text-white" />
          </div>
        </Link>
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <Link
              key={f.href}
              href={f.href}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all group"
            >
              <div
                className={`w-11 h-11 rounded-xl ${f.color} flex items-center justify-center mb-4`}
              >
                <Icon size={20} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{f.desc}</p>
              <ArrowRight
                size={16}
                className={`${f.arrow} group-hover:translate-x-1 transition-transform`}
              />
            </Link>
          );
        })}
      </div>

      {/* Recent chats */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Recent Chats</h2>
          <Link href="/chat" className="text-sm text-violet-600 hover:underline">
            View all
          </Link>
        </div>
        
        {recentChats.length === 0 ? (
          <div className="bg-white rounded-xl px-4 py-8 border border-gray-100 text-center flex flex-col items-center">
            <MessageSquare className="text-gray-300 mb-3" size={32} />
            <p className="text-gray-500 text-sm">No recent activity yet.</p>
            <p className="text-gray-400 text-xs mt-1">Start a chat or build a resume to see history here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentChats.map((chat) => {
              const Icon = iconMap[chat.iconName] || MessageSquare;
              return (
                <Link
                  href={chat.href}
                  key={chat.id}
                  className="bg-white rounded-xl px-4 py-3 border border-gray-100 flex items-center gap-4 hover:bg-gray-50 transition-colors cursor-pointer block"
                >
                  <div
                    className={`w-10 h-10 rounded-lg ${chat.color} flex items-center justify-center shrink-0`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-gray-900">
                      {chat.title}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {chat.preview}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">
                    {chat.time}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
