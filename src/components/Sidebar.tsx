"use client";

import React, { useState, useEffect } from "react";
import { formatTimeAgo, RecentActivity } from "@/lib/recentChats";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  MessageSquare,
  FileText,
  Mic,
  Bot,
  Briefcase,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquareQuote,
} from "lucide-react";
import Logo from "./Logo";
import { clsx } from "clsx";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/chat", label: "AI Chatbot", icon: MessageSquare },
  { href: "/college-assistant", label: "College Assistant", icon: Bot },
  { href: "/resume", label: "Resume Builder", icon: FileText },
  { href: "/mock-interview", label: "Mock Interview", icon: Mic },
  { href: "/career-hub", label: "Career Hub", icon: Briefcase },
  { href: "/settings", label: "Settings", icon: Settings },
];

const Sidebar = React.memo(function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [recentChats, setRecentChats] = useState<RecentActivity[]>([]);

  const loadChats = () => {
    const saved = localStorage.getItem('recentChats');
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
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

  if (pathname === "/login") {
    return null;
  }

  return (
    <aside className={clsx("h-screen bg-white border-r border-gray-100 flex flex-col sticky top-0 transition-all duration-300", isCollapsed ? "w-20" : "w-64")}>
      <div className="p-5 border-b border-gray-50 flex items-center justify-between">
        {!isCollapsed && <Logo size={42} />}
        {isCollapsed && <div className="mx-auto text-violet-600"><Logo size={28} /></div>}
        {!isCollapsed && (
          <button onClick={() => setIsCollapsed(true)} className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
            <PanelLeftClose size={18} />
          </button>
        )}
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all",
                isActive
                  ? "bg-violet-50 text-violet-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon
                size={18}
                className={isActive ? "text-violet-600 min-w-[18px]" : "text-gray-400 min-w-[18px]"}
              />
              {!isCollapsed && item.label}
            </Link>
          );
        })}
      </nav>

      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto px-4 py-2 mb-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">Recent Chats</h3>
          <div className="space-y-1">
            {recentChats.map((chat) => (
              <Link href={chat.href} key={chat.id} className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all text-gray-600 hover:bg-gray-50 hover:text-gray-900 group">
                <MessageSquareQuote size={16} className="text-gray-400 group-hover:text-violet-500 min-w-[16px]" />
                <div className="flex-1 truncate">
                  <span className="block truncate">{chat.title}</span>
                  <span className="block text-[10px] text-gray-400">{chat.time}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {isCollapsed && (
        <div className="flex justify-center p-4">
          <button onClick={() => setIsCollapsed(false)} className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
            <PanelLeftOpen size={18} />
          </button>
        </div>
      )}

      <div className={clsx("p-4 border-t border-gray-50 text-xs text-gray-400", isCollapsed ? "text-center" : "text-center")}>
        {!isCollapsed ? "© 2026 CampusGPT" : "© 26"}
      </div>
    </aside>
  );
});

export default Sidebar;
