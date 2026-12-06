"use client";

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Image as ImageIcon,
  FileText,
  Mic,
  Camera,
  Paperclip,
  Zap,
  Brain,
  X,
  Loader2,
  Sun,
  Moon,
  Globe,
  User,
  Copy,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Check,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { addRecentActivity } from "@/lib/recentChats";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string;
};

export default function ChatPage() {
  const { user } = useAuth();
  const studentName = user?.displayName || "Student";
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hi ${studentName}! I'm CampusGPT – your AI college assistant. Ask me anything about studies, coding, assignments, or upload an image/PDF. How can I help you today?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"fast" | "thinking">("fast");
  const [showAttach, setShowAttach] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [language, setLanguage] = useState<"EN" | "TE">("EN");
  const [isRecording, setIsRecording] = useState(false);
  const [filePreview, setFilePreview] = useState<{name:string, size:string, type:'image'|'pdf'} | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true';
    setIsDarkMode(isDark);
    if (isDark) document.documentElement.classList.add('dark');
  }, []);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('darkMode', newMode.toString());
    document.documentElement.classList.toggle('dark', newMode);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setFilePreview({
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + " MB",
        type: file.type.includes("pdf") ? "pdf" : "image"
      });
    }
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const renderMessageContent = (content: string) => {
    if (!content.includes('```')) return <div className="whitespace-pre-wrap">{content}</div>;

    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        const language = match?.[1] || 'text';
        const code = match?.[2] || part.replace(/```/g, '');
        const codeId = `${index}-${Date.now()}`;
        return (
          <div key={index} className="my-3 rounded-xl overflow-hidden bg-gray-900 border border-gray-800 shadow-md font-mono text-[13px]">
            <div className="flex items-center justify-between px-4 py-2 bg-gray-950 border-b border-gray-800 text-xs">
              <span className="text-gray-400 font-medium uppercase tracking-wider">{language}</span>
              <button onClick={() => handleCopyCode(code, codeId)} className="text-gray-400 hover:text-white transition flex items-center gap-1">
                {copiedCodeId === codeId ? <><Check size={12} className="text-green-400" /> Copied</> : <><Copy size={12} /> Copy</>}
              </button>
            </div>
            <div className="p-4 overflow-x-auto text-gray-300 whitespace-pre">
              {code}
            </div>
          </div>
        );
      }
      return <div key={index} className="whitespace-pre-wrap">{part}</div>;
    });
  };

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    addRecentActivity({
      title: "AI Chat",
      preview: userMsg.content,
      iconName: "MessageSquare",
      color: "bg-blue-100 text-blue-600",
      href: "/chat"
    });

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg]
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, content: m.content })),
          mode: "general",
          chatMode: mode,
        }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.content || data.error || "No response",
          provider: data.provider,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Network error. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div 
      className={`flex flex-col h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 z-50 bg-violet-600/10 border-4 border-dashed border-violet-500 rounded-xl flex items-center justify-center">
          <div className="bg-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 text-violet-700 font-medium">
            <FileText className="animate-bounce" /> Drop file here to upload
          </div>
        </div>
      )}

      {/* Header */}
      <div className={`border-b px-6 py-4 flex items-center justify-between ${isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-100 bg-white'}`}>
        <div>
          <h1 className="font-semibold text-lg">AI Chatbot</h1>
          <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Studies • Coding • Assignments • Image & PDF
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="CampusGPT" width={32} height={32} className="object-contain" />
          </div>
          {/* Toggles */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLanguage(l => l === "EN" ? "TE" : "EN")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition ${isDarkMode ? 'bg-gray-800 text-gray-300 hover:text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <Globe size={14} /> {language}
            </button>
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-full transition ${isDarkMode ? 'bg-gray-800 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}
            >
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          <div className={`flex items-center gap-1 rounded-full p-1 border ${isDarkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
            <button
              onClick={() => setMode("fast")}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                mode === "fast"
                  ? (isDarkMode ? "bg-violet-600 shadow-md text-white border border-violet-500" : "bg-violet-600 shadow-md text-white border border-violet-700")
                  : (isDarkMode ? "text-gray-400 hover:text-gray-300" : "text-gray-500 hover:text-gray-700")
              }`}
            >
              <Zap size={14} className={mode === "fast" ? "fill-white" : ""} /> Fast
            </button>
            <button
              onClick={() => setMode("thinking")}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                mode === "thinking"
                  ? (isDarkMode ? "bg-violet-600 shadow-md text-white border border-violet-500" : "bg-violet-600 shadow-md text-white border border-violet-700")
                  : (isDarkMode ? "text-gray-400 hover:text-gray-300" : "text-gray-500 hover:text-gray-700")
              }`}
            >
              <Brain size={14} className={mode === "thinking" ? "fill-white" : ""} /> Thinking
            </button>
          </div>

        </div>
      </div>

      {/* Messages */}
      <div className={`flex-1 overflow-y-auto p-6 space-y-6 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        {messages.length === 1 && messages[0].id === 'welcome' && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto opacity-70">
            <div className={`w-20 h-20 rounded-3xl ${isDarkMode ? 'bg-gray-800' : 'bg-white shadow-xl'} flex items-center justify-center mb-6 overflow-hidden`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="CampusGPT" className="w-12 h-12 object-contain" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Welcome to CampusGPT</h2>
            <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              I'm here to assist you with your college journey. You can ask me to explain concepts, debug code, review your assignments, or help prepare for exams.
            </p>
          </div>
        )}

        {(messages.length > 1 || messages[0].id !== 'welcome') && messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${
              m.role === "user" ? "items-end" : "items-start"
            } group`}
          >
            <div
              className={`max-w-[75%] rounded-2xl px-5 py-4 text-[15px] leading-relaxed shadow-sm transition-all ${
                m.role === "user"
                  ? "bg-violet-600 text-white rounded-tr-sm"
                  : isDarkMode ? "bg-gray-800 border-gray-700 text-gray-200 rounded-tl-sm border" : "bg-white border border-gray-100 text-gray-800 rounded-tl-sm"
              }`}
            >
              {renderMessageContent(m.content)}
            </div>
            
            {/* Response Actions for AI */}
            {m.role === "assistant" && (
              <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity pl-2">
                <button className={`p-1.5 rounded-lg ${isDarkMode ? 'text-gray-500 hover:text-gray-300 hover:bg-gray-800' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`} title="Copy">
                  <Copy size={14} />
                </button>
                <button className={`p-1.5 rounded-lg ${isDarkMode ? 'text-gray-500 hover:text-gray-300 hover:bg-gray-800' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`} title="Regenerate">
                  <RotateCcw size={14} />
                </button>
                <button className={`p-1.5 rounded-lg ${isDarkMode ? 'text-gray-500 hover:text-gray-300 hover:bg-gray-800' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`} title="Good response">
                  <ThumbsUp size={14} />
                </button>
                <button className={`p-1.5 rounded-lg ${isDarkMode ? 'text-gray-500 hover:text-gray-300 hover:bg-gray-800' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`} title="Bad response">
                  <ThumbsDown size={14} />
                </button>
                <button className={`p-1.5 rounded-lg ${isDarkMode ? 'text-gray-500 hover:text-gray-300 hover:bg-gray-800' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`} title="Share">
                  <Share2 size={14} />
                </button>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className={`rounded-2xl px-5 py-4 flex items-center gap-3 text-[15px] border shadow-sm rounded-tl-sm ${isDarkMode ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-white border-gray-100 text-gray-500'}`}>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce"></div>
              </div>
              <span>CampusGPT is thinking...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className={`border-t p-4 ${isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-100 bg-white'}`}>
        <div className="max-w-3xl mx-auto">
          {/* Quick Action Chips */}
          {!isRecording && !filePreview && messages.length === 1 && (
            <div className="flex overflow-x-auto pb-3 mb-1 gap-2 hide-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              {['Exam Prep', 'Code Debug', 'Assignment Help', 'Resume Review', 'Mock Interview', 'Lab Report'].map(chip => (
                <button 
                  key={chip} 
                  onClick={() => setInput(chip)} 
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition ${isDarkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900 shadow-sm'}`}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {showAttach && (
            <div className="mb-3 flex gap-2 flex-wrap">
              <button
                onClick={() => fileRef.current?.click()}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700 text-gray-200' : 'bg-gray-50 hover:bg-gray-100'}`}
              >
                <Camera size={16} /> Camera / Gallery
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700 text-gray-200' : 'bg-gray-50 hover:bg-gray-100'}`}
              >
                <FileText size={16} /> PDF / Files
              </button>
              <button className={`relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700 text-violet-300' : 'bg-violet-50 hover:bg-violet-100 text-violet-700'}`}>
                <Paperclip size={16} /> 
                <span className="font-medium">SIST ERP</span>
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full animate-pulse shadow-sm">SOON</span>
              </button>
              <button
                onClick={() => setShowAttach(false)}
                className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* File Preview Card */}
          {filePreview && (
            <div className={`mb-3 p-3 rounded-xl border flex items-center justify-between max-w-sm shadow-sm ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-3 overflow-hidden">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${filePreview.type === 'pdf' ? 'bg-red-100 text-red-500' : 'bg-blue-100 text-blue-500'}`}>
                  {filePreview.type === 'pdf' ? <FileText size={20} /> : <ImageIcon size={20} />}
                </div>
                <div className="truncate">
                  <p className={`text-sm font-medium truncate ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>{filePreview.name}</p>
                  <p className="text-xs text-gray-500">{filePreview.size}</p>
                </div>
              </div>
              <button onClick={() => setFilePreview(null)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg transition shrink-0 bg-gray-50 hover:bg-red-50 dark:bg-gray-900 dark:hover:bg-red-900/30">
                <Trash2 size={16} />
              </button>
            </div>
          )}

          <div className={`flex items-end gap-3 rounded-2xl border px-4 py-3 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
            <button
              onClick={() => setShowAttach(!showAttach)}
              className={`p-2 rounded-xl transition ${isDarkMode ? 'text-gray-400 hover:text-violet-400 hover:bg-gray-700' : 'text-gray-500 hover:text-violet-600 hover:bg-white'}`}
            >
              <Paperclip size={20} />
            </button>

            {isRecording ? (
              <div className="flex-1 flex items-center gap-3 h-10 px-2">
                <div className="flex items-center gap-1">
                  <div className="w-1 h-4 bg-violet-500 rounded-full animate-[pulse_1s_ease-in-out_infinite]"></div>
                  <div className="w-1 h-6 bg-violet-500 rounded-full animate-[pulse_1.2s_ease-in-out_infinite]"></div>
                  <div className="w-1 h-3 bg-violet-500 rounded-full animate-[pulse_0.8s_ease-in-out_infinite]"></div>
                  <div className="w-1 h-5 bg-violet-500 rounded-full animate-[pulse_1.1s_ease-in-out_infinite]"></div>
                  <div className="w-1 h-7 bg-violet-500 rounded-full animate-[pulse_1.3s_ease-in-out_infinite]"></div>
                  <div className="w-1 h-4 bg-violet-500 rounded-full animate-[pulse_0.9s_ease-in-out_infinite]"></div>
                </div>
                <span className="text-violet-600 font-medium text-sm animate-pulse">Listening...</span>
              </div>
            ) : (
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask anything... (studies, coding, upload image/PDF)"
                rows={1}
                className={`flex-1 bg-transparent outline-none resize-none text-sm max-h-32 py-2 ${isDarkMode ? 'text-white placeholder-gray-500' : 'text-gray-900'}`}
              />
            )}

            <button 
              onClick={() => setIsRecording(!isRecording)}
              className={`p-2 rounded-xl transition ${isRecording ? (isDarkMode ? 'text-red-400 bg-red-900/30' : 'text-red-500 bg-red-50') : (isDarkMode ? 'text-gray-400 hover:text-violet-400 hover:bg-gray-700' : 'text-gray-500 hover:text-violet-600 hover:bg-white')}`}
            >
              <Mic size={20} />
            </button>

            <button
              onClick={sendMessage}
              disabled={loading || (!input.trim() && !filePreview)}
              className="w-10 h-10 rounded-full bg-violet-600 text-white flex items-center justify-center hover:bg-violet-700 disabled:opacity-50 transition"
            >
              <Send size={18} />
            </button>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                const file = e.target.files[0];
                setFilePreview({
                  name: file.name,
                  size: (file.size / 1024 / 1024).toFixed(2) + " MB",
                  type: file.type.includes("pdf") ? "pdf" : "image"
                });
                setShowAttach(false);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
