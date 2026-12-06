"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, Play, Loader2, CheckCircle2, AlertCircle, RefreshCw, Send, ArrowRight } from "lucide-react";
import { addRecentActivity } from "@/lib/recentChats";

type InterviewState = "setup" | "interview" | "loading" | "report";

interface QA {
  question: string;
  answer: string;
  feedback?: string;
}

export default function MockInterviewPage() {
  const [appState, setAppState] = useState<InterviewState>("setup");
  const [loadingMsg, setLoadingMsg] = useState("");
  const [error, setError] = useState("");

  // Setup fields
  const [role, setRole] = useState("Software Engineer");
  const [level, setLevel] = useState("Fresher");
  const [type, setType] = useState("Technical");
  const [difficulty, setDifficulty] = useState("Medium");
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [jobDescription, setJobDescription] = useState("");

  // Interview state
  const [history, setHistory] = useState<QA[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [lastFeedback, setLastFeedback] = useState("");

  // Report state
  const [report, setReport] = useState<any>(null);

  // Auto-scroll to bottom of chat
  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (appState === "interview") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [history, currentQuestion, lastFeedback]);

  const startInterview = async () => {
    setAppState("loading");
    setLoadingMsg("Generating your first question...");
    setError("");

    try {
      addRecentActivity({
        title: "Mock Interview",
        preview: `Role: ${role} (${level})`,
        iconName: "Mic",
        color: "bg-blue-100 text-blue-600",
        href: "/mock-interview"
      });

      const res = await fetch("/api/mock-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start_interview",
          payload: { role, level, type, difficulty, jobDescription }
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setHistory([]);
      setCurrentQuestion(data.data.question);
      setLastFeedback("");
      setAppState("interview");
    } catch (err: any) {
      setError(err.message || "Failed to start interview");
      setAppState("setup");
    }
  };

  const submitAnswer = async () => {
    if (!currentAnswer.trim()) return;

    const currentQA: QA = { question: currentQuestion, answer: currentAnswer };
    const newHistory = [...history, currentQA];
    setHistory(newHistory);
    setCurrentAnswer("");
    
    // Check if we reached the end
    if (newHistory.length >= totalQuestions) {
      await finishInterview(newHistory);
      return;
    }

    setAppState("loading");
    setLoadingMsg("Evaluating answer and generating next question...");
    setError("");

    try {
      const res = await fetch("/api/mock-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_answer",
          payload: { role, level, type, difficulty, history: newHistory, currentAnswer }
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setLastFeedback(data.data.feedback || "");
      setCurrentQuestion(data.data.question);
      setAppState("interview");
    } catch (err: any) {
      setError(err.message || "Failed to submit answer");
      setAppState("interview");
      // Revert history so user can try submitting again
      setHistory(history);
      setCurrentAnswer(currentQA.answer);
    }
  };

  const finishInterview = async (finalHistory: QA[]) => {
    setAppState("loading");
    setLoadingMsg("Analyzing your performance and generating report...");
    setError("");

    try {
      const res = await fetch("/api/mock-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_report",
          payload: { role, level, type, history: finalHistory }
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setReport(data.data);
      setAppState("report");
    } catch (err: any) {
      setError(err.message || "Failed to generate report");
      // Allow them to retry finishing
      setAppState("interview");
    }
  };

  const resetInterview = () => {
    setAppState("setup");
    setHistory([]);
    setCurrentQuestion("");
    setCurrentAnswer("");
    setLastFeedback("");
    setReport(null);
    setError("");
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto min-h-screen">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
          <Mic size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mock Interview</h1>
          <p className="text-sm text-gray-500">
            AI interviewer • Real-time feedback • Score report
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-700 text-sm font-medium">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {appState === "setup" && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-700">Target Job Role</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full mt-1.5 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="e.g. Software Engineer"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700">Experience Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full mt-1.5 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option>Fresher</option>
                <option>0-1 Year</option>
                <option>1-3 Years</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Interview Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full mt-1.5 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option>Technical</option>
                <option>HR</option>
                <option>Mixed</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full mt-1.5 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Number of Questions</label>
              <select
                value={totalQuestions}
                onChange={(e) => setTotalQuestions(Number(e.target.value))}
                className="w-full mt-1.5 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Job Description (Optional)</label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={4}
              className="w-full mt-1.5 px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              placeholder="Paste the job description here to get highly targeted questions..."
            />
          </div>

          <button
            onClick={startInterview}
            disabled={!role.trim()}
            className="w-full md:w-auto px-8 py-3.5 bg-blue-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Play size={18} /> Start Interview
          </button>
        </div>
      )}

      {appState === "loading" && (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 shadow-sm flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 size={40} className="text-blue-600 animate-spin mb-4" />
          <h3 className="text-lg font-medium text-gray-800">{loadingMsg}</h3>
          <p className="text-sm text-gray-500 mt-2 text-center max-w-sm">
            Our AI is analyzing your profile and crafting the best experience...
          </p>
        </div>
      )}

      {appState === "interview" && (
        <div className="flex flex-col h-[70vh] bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center shrink-0">
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">
                {role} • {type}
              </p>
              <h2 className="text-sm font-bold text-gray-800">
                Question {history.length + 1} of {totalQuestions}
              </h2>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Mic size={20} />
            </div>
          </div>

          {/* Chat History & Current Question */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {history.map((item, idx) => (
              <div key={idx} className="space-y-4">
                {/* AI Question */}
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex-shrink-0 flex items-center justify-center text-white font-bold text-xs">AI</div>
                  <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-5 py-3.5 text-sm text-gray-800 max-w-[85%]">
                    {item.question}
                  </div>
                </div>
                {/* User Answer */}
                <div className="flex gap-4 flex-row-reverse">
                  <div className="w-8 h-8 rounded-full bg-gray-800 flex-shrink-0 flex items-center justify-center text-white font-bold text-xs">You</div>
                  <div className="bg-blue-600 rounded-2xl rounded-tr-sm px-5 py-3.5 text-sm text-white max-w-[85%]">
                    {item.answer}
                  </div>
                </div>
              </div>
            ))}

            {/* AI Feedback for previous answer */}
            {lastFeedback && (
              <div className="flex gap-4">
                 <div className="w-8 h-8 rounded-full bg-green-500 flex-shrink-0 flex items-center justify-center text-white">
                  <CheckCircle2 size={16} />
                 </div>
                 <div className="bg-green-50 border border-green-100 rounded-2xl rounded-tl-sm px-5 py-3.5 text-sm text-green-800 max-w-[85%]">
                   <p className="font-semibold text-xs uppercase mb-1 opacity-70">Feedback</p>
                   {lastFeedback}
                 </div>
              </div>
            )}

            {/* Current Question */}
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex-shrink-0 flex items-center justify-center text-white font-bold text-xs">AI</div>
              <div className="bg-blue-50 border border-blue-100 rounded-2xl rounded-tl-sm px-5 py-3.5 text-sm text-blue-900 max-w-[85%] font-medium">
                {currentQuestion}
              </div>
            </div>
            
            <div ref={chatEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-100 bg-white shrink-0">
            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder="Type your answer here..."
              rows={3}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none mb-3"
            />
            <div className="flex justify-between items-center">
              <button
                onClick={resetInterview}
                className="text-sm font-medium text-gray-500 hover:text-gray-900 px-3 py-2"
              >
                End Interview
              </button>
              <button
                onClick={submitAnswer}
                disabled={!currentAnswer.trim()}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {history.length === totalQuestions - 1 ? "Submit & Finish" : "Submit Answer"} <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {appState === "report" && report && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={40} />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Interview Complete!</h2>
            <p className="text-gray-500 mt-2">Here is your AI evaluation for the {role} role.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-gray-50 rounded-2xl p-6 text-center border border-gray-100">
              <p className="text-sm font-medium text-gray-500 uppercase mb-2">Overall Score</p>
              <p className="text-5xl font-bold text-blue-600">{report.overallScore}<span className="text-xl text-gray-400">/100</span></p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6 text-center border border-gray-100">
              <p className="text-sm font-medium text-gray-500 uppercase mb-2">Technical</p>
              <p className="text-4xl font-bold text-gray-800">{report.technicalScore}<span className="text-lg text-gray-400">/100</span></p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6 text-center border border-gray-100">
              <p className="text-sm font-medium text-gray-500 uppercase mb-2">Communication</p>
              <p className="text-4xl font-bold text-gray-800">{report.communicationScore}<span className="text-lg text-gray-400">/100</span></p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
            <div>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                <span className="w-2 h-6 bg-green-500 rounded-full"></span> Strengths
              </h3>
              <ul className="space-y-3">
                {report.strengths.map((s: string, i: number) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-700">
                    <CheckCircle2 size={18} className="text-green-500 shrink-0" /> {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                <span className="w-2 h-6 bg-red-500 rounded-full"></span> Areas to Improve
              </h3>
              <ul className="space-y-3">
                {report.weaknesses.map((w: string, i: number) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-700">
                    <AlertCircle size={18} className="text-red-500 shrink-0" /> {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 mb-8">
            <h3 className="font-semibold text-blue-900 mb-2">Preparation Advice</h3>
            <p className="text-sm text-blue-800/80 leading-relaxed">{report.advice}</p>
            
            {report.topicsToImprove && report.topicsToImprove.length > 0 && (
              <div className="mt-4 pt-4 border-t border-blue-200/50">
                <p className="text-xs font-semibold text-blue-900 uppercase tracking-wider mb-3">Key Topics to Study</p>
                <div className="flex flex-wrap gap-2">
                  {report.topicsToImprove.map((topic: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-white border border-blue-200 text-blue-700 rounded-lg text-xs font-medium">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6 border-t border-gray-100">
            <button
              onClick={() => {
                setAppState("setup");
                setHistory([]);
                setReport(null);
                startInterview(); // Fast restart with same settings
              }}
              className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
            >
              <RefreshCw size={18} /> Try Again (Same Settings)
            </button>
            <button
              onClick={resetInterview}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-md shadow-blue-200"
            >
              New Interview <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
