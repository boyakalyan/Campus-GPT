export type RecentActivity = {
  id: string;
  title: string;
  preview: string;
  time: string;
  timestamp: number;
  iconName: "FileText" | "Mic" | "Bot" | "Briefcase" | "MessageSquare";
  color: string;
  href: string;
};

export const addRecentActivity = (activity: Omit<RecentActivity, "id" | "time" | "timestamp">) => {
  if (typeof window === "undefined") return;
  
  const saved = localStorage.getItem("recentChats");
  let chats: RecentActivity[] = [];
  try {
    if (saved) chats = JSON.parse(saved);
  } catch (e) {}

  const newChat: RecentActivity = {
    ...activity,
    id: Date.now().toString(),
    timestamp: Date.now(),
    time: "Just now"
  };

  // Prevent duplicates of exact same action in a row
  if (chats.length > 0 && chats[0].title === newChat.title && chats[0].preview === newChat.preview) {
    chats[0].timestamp = newChat.timestamp;
    chats[0].time = newChat.time;
  } else {
    chats.unshift(newChat);
  }

  // Keep only the latest 8
  chats = chats.slice(0, 8);
  localStorage.setItem("recentChats", JSON.stringify(chats));
  
  // Dispatch custom event to notify other components
  window.dispatchEvent(new Event("recentChatsUpdated"));
};

export const formatTimeAgo = (timestamp: number) => {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};
